import { randomUUID } from "node:crypto";
import fastifyCookie from "@fastify/cookie";
import fastifyCors from "@fastify/cors";
import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from "fastify";
import { AppError, STAGE_01_AVAILABILITY } from "@tbd/contracts";
import { createLogger, type Logger, type LogSink } from "@tbd/observability";
import { AuthEngine } from "./auth/auth-engine.js";
import {
  DisabledEmailDelivery,
  LocalDevMailbox,
  type EmailDelivery,
} from "./auth/email-delivery.js";
import { GoogleOAuthAdapter } from "./auth/google-adapter.js";
import { InMemoryAuthRepository, type AuthRepository } from "./auth/repository.js";
import type { ApiConfig } from "./config/env.js";

export interface AppDependencies {
  repository?: AuthRepository;
  emailDelivery?: EmailDelivery;
  logger?: Logger;
  sink?: LogSink;
  now?: () => Date;
}

export interface RequireSessionResult {
  user: {
    id: string;
    email: string;
    displayName: string;
    role: "user" | "admin" | "owner";
    emailVerified: boolean;
    createdAt: string;
  };
  session: {
    id: string;
    userId: string;
    createdAt: string;
    expiresAt: string;
    lastSeenAt: string;
    userAgent: string | null;
    current?: boolean;
  };
  token: string;
}

export function buildApp(config: ApiConfig, deps: AppDependencies = {}): FastifyInstance {
  const app = Fastify({
    logger: false,
    bodyLimit: 128 * 1024,
  });

  const logger =
    deps.logger ??
    createLogger({
      module: "api",
      minLevel: config.LOG_LEVEL,
      ...(deps.sink ? { sink: deps.sink } : {}),
    });
  const repository = deps.repository ?? new InMemoryAuthRepository();
  const emailDelivery: EmailDelivery =
    deps.emailDelivery ??
    (config.AUTH_DEV_MAILBOX && config.NODE_ENV !== "production"
      ? new LocalDevMailbox()
      : new DisabledEmailDelivery());
  const googleAdapter = new GoogleOAuthAdapter(Boolean(config.AUTH_GOOGLE_CLIENT_ID));
  const engine = new AuthEngine({
    repository,
    emailDelivery,
    logger,
    now: deps.now,
    sessionTtlHours: config.SESSION_TTL_HOURS,
  });

  void app.register(fastifyCookie);
  void app.register(fastifyCors, {
    origin: config.CORS_ORIGIN,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    maxAge: 600,
  });

  app.addHook("onSend", async (_request, reply, payload) => {
    reply.header("X-Content-Type-Options", "nosniff");
    reply.header("X-Frame-Options", "DENY");
    reply.header("Referrer-Policy", "no-referrer");
    reply.header("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
    reply.header("Cache-Control", "no-store");
    return payload;
  });

  // CSRF defense in depth: SameSite=Lax cookie plus Origin check on mutations.
  app.addHook("onRequest", async (request, reply) => {
    const method = request.method.toUpperCase();
    if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;
    const origin = request.headers.origin;
    if (origin && origin !== config.CORS_ORIGIN) {
      const error = new AppError("FORBIDDEN", "Request origin is not allowed");
      return reply.code(403).send(error.toPayload());
    }
  });

  app.setNotFoundHandler((_request, reply) => {
    return reply.code(404).send({
      code: "NOT_FOUND",
      message: "Route not found",
      retryable: false,
    });
  });

  app.setErrorHandler((error: unknown, request, reply) => {
    const correlationId = randomUUID();
    if (error instanceof AppError) {
      const payload = { ...error.toPayload(), correlationId };
      if (error.status >= 500) {
        logger.error("api.app_error", { correlationId, code: error.code, error });
      } else {
        logger.info("api.app_error", { correlationId, code: error.code });
      }
      return reply.code(error.status).send(payload);
    }
    const statusCode =
      typeof error === "object" && error !== null && "statusCode" in error
        ? Number((error as { statusCode?: unknown }).statusCode)
        : undefined;
    if (statusCode !== undefined && statusCode >= 400 && statusCode < 500) {
      return reply.code(statusCode).send({
        code: "VALIDATION_ERROR",
        message: "Invalid request",
        retryable: false,
        correlationId,
      });
    }
    logger.error("api.unhandled_error", {
      correlationId,
      method: request.method,
      route: request.routeOptions?.url,
      error,
    });
    return reply.code(500).send({
      code: "INTERNAL_ERROR",
      message: "Unexpected server error",
      retryable: false,
      correlationId,
    });
  });

  function setSessionCookie(reply: FastifyReply, token: string, expiresAt: string): void {
    reply.setCookie(config.SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: config.SESSION_COOKIE_SECURE,
      path: "/",
      expires: new Date(expiresAt),
    });
  }

  function clearSessionCookie(reply: FastifyReply): void {
    reply.clearCookie(config.SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: "lax",
      secure: config.SESSION_COOKIE_SECURE,
      path: "/",
    });
  }

  async function requireSession(request: FastifyRequest): Promise<RequireSessionResult> {
    const token = request.cookies[config.SESSION_COOKIE_NAME];
    const current = await engine.getSession(token);
    if (!current || !token) {
      throw new AppError("UNAUTHORIZED", "Authentication required");
    }
    return { ...current, token };
  }

  app.get("/api/health", async () => ({
    status: "ok",
    service: "tbd-api",
    version: "0.1.0",
    time: new Date().toISOString(),
  }));

  app.get("/api/meta/availability", async () => {
    const google = await googleAdapter.status();
    return {
      stage: "01",
      auth: {
        googleSignIn: google.status,
        googleSignInReason: google.reason,
        emailDelivery: "not-configured",
        accountStore: "in-memory-reference",
        postgresPersistence: "not-connected",
      },
      features: STAGE_01_AVAILABILITY,
    };
  });

  app.post("/api/auth/register", async (request, reply) => {
    const result = await engine.register(request.body);
    return reply.code(201).send(result);
  });

  app.post("/api/auth/verify-email", async (request) => {
    return engine.verifyEmail(request.body);
  });

  app.post("/api/auth/resend-verification", async (request) => {
    return engine.resendVerification(request.body);
  });

  app.post("/api/auth/login", async (request, reply) => {
    const { sessionToken, ...result } = await engine.login(
      request.body,
      request.headers["user-agent"] ?? null,
    );
    setSessionCookie(reply, sessionToken, result.session.expiresAt);
    return reply.code(200).send(result);
  });

  app.post("/api/auth/logout", async (request, reply) => {
    const token = request.cookies[config.SESSION_COOKIE_NAME];
    await engine.logout(token);
    clearSessionCookie(reply);
    return reply.code(204).send();
  });

  app.get("/api/auth/me", async (request) => {
    const { user, session } = await requireSession(request);
    return { user, session };
  });

  app.get("/api/auth/sessions", async (request) => {
    const { user, token } = await requireSession(request);
    const sessions = await engine.listSessions(user.id, token);
    return { sessions };
  });

  app.post("/api/auth/sessions/:id/revoke", async (request, reply) => {
    const { user, session } = await requireSession(request);
    const params = request.params as { id?: string };
    if (!params.id) throw new AppError("VALIDATION_ERROR", "Session ID is required");
    await engine.revokeSession(user.id, params.id);
    if (params.id === session.id) clearSessionCookie(reply);
    logger.info("auth.session.revoked_route", { userId: user.id });
    return reply.code(204).send();
  });

  app.post("/api/auth/password/forgot", async (request, reply) => {
    const result = await engine.requestPasswordReset(request.body);
    return reply.code(202).send(result);
  });

  app.post("/api/auth/password/reset", async (request) => {
    await engine.resetPassword(request.body);
    return { ok: true };
  });

  app.post("/api/auth/google", async () => {
    // Refuse honestly; never simulate a successful provider login.
    await googleAdapter.createAuthorizationUrl();
  });

  app.get("/api/dev/mailbox", async () => {
    if (
      config.NODE_ENV === "production" ||
      !config.AUTH_DEV_MAILBOX ||
      !(emailDelivery instanceof LocalDevMailbox)
    ) {
      throw new AppError("NOT_FOUND", "Route not found");
    }
    return { messages: emailDelivery.list() };
  });

  logger.info("api.app.created", {
    nodeEnv: config.NODE_ENV,
    emailDelivery: config.NODE_ENV === "production" ? "disabled" : emailDelivery.available ? "dev-mailbox" : "disabled",
    googleSignIn: "not-configured",
  });

  return app;
}
