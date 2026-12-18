import { afterEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { LocalDevMailbox } from "./auth/email-delivery.js";
import { InMemoryAuthRepository } from "./auth/repository.js";
import { buildApp } from "./app.js";
import { parseApiEnv, type ApiConfig } from "./config/env.js";
import { MemoryLogSink } from "@tbd/observability";

const apps: FastifyInstance[] = [];

afterEach(async () => {
  for (const app of apps.splice(0)) {
    await app.close();
  }
});

function makeConfig(overrides: Record<string, string> = {}): ApiConfig {
  return parseApiEnv({
    NODE_ENV: "test",
    CORS_ORIGIN: "http://localhost:5173",
    AUTH_DEV_MAILBOX: "true",
    ...overrides,
  });
}

interface TestContext {
  app: FastifyInstance;
  sink: MemoryLogSink;
  mailbox: LocalDevMailbox;
  setNow: (iso: string) => void;
}

function setup(overrides: Record<string, string> = {}): TestContext {
  let now = "2026-12-18T10:00:00.000Z";
  const sink = new MemoryLogSink();
  const mailbox = new LocalDevMailbox();
  const useDevMailbox = (overrides.AUTH_DEV_MAILBOX ?? "true") === "true";
  const app = buildApp(makeConfig(overrides), {
    repository: new InMemoryAuthRepository(),
    ...(useDevMailbox ? { emailDelivery: mailbox } : {}),
    sink,
    now: () => new Date(now),
  });
  apps.push(app);
  return {
    app,
    sink,
    mailbox,
    setNow: (iso: string) => {
      now = iso;
    },
  };
}

function cookieFrom(response: { headers: Record<string, unknown> }): string {
  const header = response.headers["set-cookie"];
  const raw = Array.isArray(header) ? header[0] : header;
  if (typeof raw !== "string") throw new Error("Missing Set-Cookie header");
  const first = raw.split(";")[0] ?? "";
  const index = first.indexOf("=");
  return first.slice(index + 1);
}

function cookieHeader(token: string): Record<string, string> {
  return { cookie: `tbd_session=${token}` };
}

async function registerAndVerify(
  ctx: TestContext,
  email: string,
  password: string,
  displayName: string,
): Promise<void> {
  const register = await ctx.app.inject({
    method: "POST",
    url: "/api/auth/register",
    payload: { email, password, displayName },
  });
  expect(register.statusCode).toBe(201);
  const message = ctx.mailbox
    .list()
    .filter((item) => item.to === email && item.purpose === "verify-email")
    .at(-1);
  expect(message).toBeDefined();
  const verify = await ctx.app.inject({
    method: "POST",
    url: "/api/auth/verify-email",
    payload: { token: message!.token },
  });
  expect(verify.statusCode).toBe(200);
}

async function login(
  ctx: TestContext,
  email: string,
  password: string,
): Promise<{ token: string; userId: string; sessionId: string }> {
  const response = await ctx.app.inject({
    method: "POST",
    url: "/api/auth/login",
    payload: { email, password },
    headers: { "user-agent": "vitest-agent" },
  });
  expect(response.statusCode).toBe(200);
  const body = response.json();
  return { token: cookieFrom(response), userId: body.user.id, sessionId: body.session.id };
}

describe("auth account and session lifecycle", () => {
  it("registers, verifies, logs in with an HttpOnly cookie, lists and revokes sessions", async () => {
    const ctx = setup();
    const password = "correct horse battery staple";
    const register = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email: "User@Example.com", password, displayName: "  User Satu " },
    });
    expect(register.statusCode).toBe(201);
    const registerBody = register.json();
    expect(registerBody.user).toMatchObject({
      email: "user@example.com",
      displayName: "User Satu",
      emailVerified: false,
      role: "user",
    });
    expect(registerBody.verification.deliveryAvailable).toBe(true);
    expect(register.body).not.toContain(password);
    expect(register.body).not.toContain("passwordHash");
    const verification = ctx.mailbox.list()[0];
    expect(verification?.purpose).toBe("verify-email");
    expect(verification?.token).toBeTruthy();
    expect(register.body).not.toContain(verification!.token);

    const loginBeforeVerify = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "user@example.com", password },
    });
    expect(loginBeforeVerify.statusCode).toBe(401);
    expect(loginBeforeVerify.json().code).toBe("EMAIL_NOT_VERIFIED");

    const verify = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/verify-email",
      payload: { token: verification!.token },
    });
    expect(verify.statusCode).toBe(200);
    expect(verify.json().user.emailVerified).toBe(true);

    // A used verification token cannot be replayed.
    const replay = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/verify-email",
      payload: { token: verification!.token },
    });
    expect(replay.statusCode).toBe(401);
    expect(replay.json().code).toBe("TOKEN_INVALID");

    const loginResponse = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "user@example.com", password },
      headers: { "user-agent": "vitest-agent" },
    });
    expect(loginResponse.statusCode).toBe(200);
    const setCookie = String(loginResponse.headers["set-cookie"]);
    expect(setCookie).toContain("tbd_session=");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie.toLowerCase()).toContain("samesite=lax");
    expect(setCookie).toContain("Path=/");
    const loginBody = loginResponse.json();
    expect(loginBody.user.email).toBe("user@example.com");
    expect(loginBody.session.userAgent).toBe("vitest-agent");
    const rawToken = cookieFrom(loginResponse);
    expect(loginResponse.body).not.toContain(rawToken);
    expect(loginResponse.body).not.toContain("tokenHash");

    const me = await ctx.app.inject({ method: "GET", url: "/api/auth/me", headers: cookieHeader(rawToken) });
    expect(me.statusCode).toBe(200);
    expect(me.json().user.email).toBe("user@example.com");
    expect(me.json().session.current).toBe(true);

    const sessions = await ctx.app.inject({
      method: "GET",
      url: "/api/auth/sessions",
      headers: cookieHeader(rawToken),
    });
    expect(sessions.statusCode).toBe(200);
    expect(sessions.json().sessions).toHaveLength(1);
    expect(sessions.json().sessions[0].current).toBe(true);

    // Logout revokes the session and clears the cookie.
    const logout = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/logout",
      headers: cookieHeader(rawToken),
    });
    expect(logout.statusCode).toBe(204);
    expect(String(logout.headers["set-cookie"])).toContain("tbd_session=;");
    const afterLogout = await ctx.app.inject({
      method: "GET",
      url: "/api/auth/me",
      headers: cookieHeader(rawToken),
    });
    expect(afterLogout.statusCode).toBe(401);
    expect(afterLogout.json().code).toBe("UNAUTHORIZED");

    // No secrets or emails were logged.
    const logs = ctx.sink.serialized();
    expect(logs).not.toContain(password);
    expect(logs).not.toContain(rawToken);
    expect(logs).not.toContain(verification!.token);
    expect(logs).not.toContain("user@example.com");
  });

  it("marks the cookie Secure when configured", async () => {
    const ctx = setup({ SESSION_COOKIE_SECURE: "true" });
    await registerAndVerify(ctx, "secure@example.com", "secure password 123", "Secure");
    const response = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "secure@example.com", password: "secure password 123" },
    });
    expect(String(response.headers["set-cookie"])).toContain("Secure");
  });

  it("expires sessions after the configured TTL", async () => {
    const ctx = setup();
    await registerAndVerify(ctx, "expire@example.com", "password value 123", "Expire");
    const session = await login(ctx, "expire@example.com", "password value 123");
    ctx.setNow("2026-12-19T10:00:01.000Z");
    const me = await ctx.app.inject({
      method: "GET",
      url: "/api/auth/me",
      headers: cookieHeader(session.token),
    });
    expect(me.statusCode).toBe(401);
  });

  it("locks an account after repeated failed logins and unlocks after the lock period", async () => {
    const ctx = setup();
    await registerAndVerify(ctx, "lock@example.com", "correct password 123", "Lock");
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const wrong = await ctx.app.inject({
        method: "POST",
        url: "/api/auth/login",
        payload: { email: "lock@example.com", password: "wrong password 123" },
      });
      expect(wrong.statusCode).toBe(401);
      expect(wrong.json().code).toBe("INVALID_CREDENTIALS");
    }
    const fifth = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "lock@example.com", password: "wrong password 123" },
    });
    expect(fifth.statusCode).toBe(429);
    expect(fifth.json().code).toBe("ACCOUNT_LOCKED");

    const blocked = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "lock@example.com", password: "correct password 123" },
    });
    expect(blocked.statusCode).toBe(429);

    ctx.setNow("2026-12-18T10:16:00.000Z");
    const unlocked = await login(ctx, "lock@example.com", "correct password 123");
    expect(unlocked.token).toBeTruthy();
  });

  it("prevents cross-user session access (IDOR) and isolates session lists", async () => {
    const ctx = setup();
    await registerAndVerify(ctx, "alice@example.com", "alice password 123", "Alice");
    await registerAndVerify(ctx, "bob@example.com", "bob password 123", "Bob");
    const alice = await login(ctx, "alice@example.com", "alice password 123");
    const bob = await login(ctx, "bob@example.com", "bob password 123");

    const attack = await ctx.app.inject({
      method: "POST",
      url: `/api/auth/sessions/${alice.sessionId}/revoke`,
      headers: cookieHeader(bob.token),
    });
    expect(attack.statusCode).toBe(404);
    expect(attack.json().code).toBe("NOT_FOUND");

    const aliceMe = await ctx.app.inject({
      method: "GET",
      url: "/api/auth/me",
      headers: cookieHeader(alice.token),
    });
    expect(aliceMe.statusCode).toBe(200);

    const bobSessions = await ctx.app.inject({
      method: "GET",
      url: "/api/auth/sessions",
      headers: cookieHeader(bob.token),
    });
    expect(bobSessions.json().sessions).toHaveLength(1);
    expect(bobSessions.json().sessions[0].userId).toBe(bob.userId);

    const ownRevoke = await ctx.app.inject({
      method: "POST",
      url: `/api/auth/sessions/${alice.sessionId}/revoke`,
      headers: cookieHeader(alice.token),
    });
    expect(ownRevoke.statusCode).toBe(204);
    const aliceAfter = await ctx.app.inject({
      method: "GET",
      url: "/api/auth/me",
      headers: cookieHeader(alice.token),
    });
    expect(aliceAfter.statusCode).toBe(401);
  });

  it("resets a password with a single-use token and revokes existing sessions", async () => {
    const ctx = setup();
    const email = "reset@example.com";
    const oldPassword = "old password value 123";
    const newPassword = "new password value 456";
    await registerAndVerify(ctx, email, oldPassword, "Reset");
    const session = await login(ctx, email, oldPassword);

    const forgot = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/password/forgot",
      payload: { email },
    });
    expect(forgot.statusCode).toBe(202);
    expect(forgot.json()).toMatchObject({ accepted: true, deliveryAvailable: true });
    const resetMessage = ctx.mailbox.list().filter((item) => item.purpose === "reset-password").at(-1);
    expect(resetMessage?.to).toBe(email);
    expect(forgot.body).not.toContain(resetMessage!.token);

    const reset = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/password/reset",
      payload: { token: resetMessage!.token, newPassword },
    });
    expect(reset.statusCode).toBe(200);

    const replay = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/password/reset",
      payload: { token: resetMessage!.token, newPassword: "another password 789" },
    });
    expect(replay.statusCode).toBe(401);
    expect(replay.json().code).toBe("TOKEN_INVALID");

    const oldSession = await ctx.app.inject({
      method: "GET",
      url: "/api/auth/me",
      headers: cookieHeader(session.token),
    });
    expect(oldSession.statusCode).toBe(401);

    const oldLogin = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email, password: oldPassword },
    });
    expect(oldLogin.statusCode).toBe(401);

    const newSession = await login(ctx, email, newPassword);
    expect(newSession.token).toBeTruthy();
  });

  it("reports unavailable email delivery honestly and hides the dev mailbox", async () => {
    const ctx = setup({ AUTH_DEV_MAILBOX: "false" });
    const email = "noemail@example.com";
    const password = "password value 123";
    const register = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email, password, displayName: "No Email" },
    });
    expect(register.statusCode).toBe(201);
    expect(register.json().verification.deliveryAvailable).toBe(false);
    expect(register.json().verification.message).toContain("belum dikonfigurasi");
    expect(register.body).not.toContain("token");

    const resend = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/resend-verification",
      payload: { email },
    });
    expect(resend.statusCode).toBe(200);
    expect(resend.json().deliveryAvailable).toBe(false);

    const forgot = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/password/forgot",
      payload: { email },
    });
    expect(forgot.statusCode).toBe(202);
    expect(forgot.json()).toEqual({ accepted: true, deliveryAvailable: false });

    const mailbox = await ctx.app.inject({ method: "GET", url: "/api/dev/mailbox" });
    expect(mailbox.statusCode).toBe(404);
    expect(mailbox.json().code).toBe("NOT_FOUND");
  });

  it("keeps Google Sign-In disabled and reports truthful availability", async () => {
    const ctx = setup();
    const availability = await ctx.app.inject({ method: "GET", url: "/api/meta/availability" });
    expect(availability.statusCode).toBe(200);
    const body = availability.json();
    expect(body.auth.googleSignIn).toBe("not-configured");
    expect(body.auth.emailDelivery).toBe("not-configured");
    expect(body.auth.postgresPersistence).toBe("not-connected");
    expect(body.features).toMatchObject({
      cloudSync: "not-available",
      e2ee: "not-available",
      collaboration: "not-available",
      externalStorage: "not-available",
      aiWorkspace: "not-available",
    });

    const google = await ctx.app.inject({ method: "POST", url: "/api/auth/google" });
    expect(google.statusCode).toBe(501);
    expect(google.json().code).toBe("GOOGLE_SIGN_IN_NOT_CONFIGURED");
    expect(google.headers["set-cookie"]).toBeUndefined();
  });

  it("rejects cross-origin mutations, validates input safely, and sets security headers", async () => {
    const ctx = setup();
    const evil = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      headers: { origin: "https://evil.example" },
      payload: { email: "a@example.com", password: "whatever" },
    });
    expect(evil.statusCode).toBe(403);
    expect(evil.json().code).toBe("FORBIDDEN");

    const allowedRegister = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      headers: { origin: "http://localhost:5173" },
      payload: { email: "ok@example.com", password: "password value 123", displayName: "OK" },
    });
    expect(allowedRegister.statusCode).toBe(201);

    const invalid = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email: "not-an-email", password: "short", displayName: "" },
    });
    expect(invalid.statusCode).toBe(400);
    expect(invalid.json().code).toBe("VALIDATION_ERROR");
    expect(invalid.body).not.toContain("short");

    const badJson = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      headers: { "content-type": "application/json" },
      payload: "{not-json",
    });
    expect(badJson.statusCode).toBe(400);
    expect(badJson.json().code).toBe("VALIDATION_ERROR");

    const health = await ctx.app.inject({ method: "GET", url: "/api/health" });
    expect(health.statusCode).toBe(200);
    expect(health.headers["x-content-type-options"]).toBe("nosniff");
    expect(health.headers["x-frame-options"]).toBe("DENY");
    expect(health.headers["referrer-policy"]).toBe("no-referrer");
    expect(health.headers["content-security-policy"]).toContain("default-src 'none'");

    const notFound = await ctx.app.inject({ method: "GET", url: "/api/does-not-exist" });
    expect(notFound.statusCode).toBe(404);
    expect(notFound.json().code).toBe("NOT_FOUND");
  });

  it("supports resend verification with a local test mailbox", async () => {
    const ctx = setup();
    const email = "resend@example.com";
    const register = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email, password: "password value 123", displayName: "Resend" },
    });
    expect(register.statusCode).toBe(201);
    const resend = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/resend-verification",
      payload: { email },
    });
    expect(resend.statusCode).toBe(200);
    expect(resend.json().deliveryAvailable).toBe(true);
    expect(ctx.mailbox.list().filter((item) => item.purpose === "verify-email")).toHaveLength(2);
    expect(resend.body).not.toContain("token");
  });
});

