import { describe, expect, it } from "vitest";
import { parseApiEnv } from "./env.js";

describe("API environment validation", () => {
  it("applies safe local defaults and converts empty optional values", () => {
    const config = parseApiEnv({ DATABASE_URL: "", AUTH_GOOGLE_CLIENT_ID: "" });
    expect(config).toMatchObject({
      NODE_ENV: "development",
      API_HOST: "127.0.0.1",
      API_PORT: 3001,
      LOG_LEVEL: "info",
      CORS_ORIGIN: "http://localhost:5173",
      SESSION_COOKIE_NAME: "tbd_session",
      SESSION_COOKIE_SECURE: false,
      SESSION_TTL_HOURS: 24,
      AUTH_EMAIL_DELIVERY_MODE: "disabled",
      AUTH_DEV_MAILBOX: false,
    });
    expect(config.DATABASE_URL).toBeUndefined();
    expect(config.AUTH_GOOGLE_CLIENT_ID).toBeUndefined();
  });

  it("rejects invalid values without echoing secret values in the error", () => {
    let message = "";
    try {
      parseApiEnv({
        NODE_ENV: "staging",
        API_PORT: "99999",
        DATABASE_URL: "postgres://user:super-secret-value@localhost/db",
        AUTH_EMAIL_DELIVERY_MODE: "smtp",
      });
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }
    expect(message).toContain("Invalid API environment");
    expect(message).toContain("NODE_ENV");
    expect(message).toContain("API_PORT");
    expect(message).toContain("AUTH_EMAIL_DELIVERY_MODE");
    expect(message).not.toContain("super-secret-value");
    expect(message).not.toContain("postgres://");
  });

  it("forbids the dev mailbox and insecure cookies in production", () => {
    expect(() =>
      parseApiEnv({
        NODE_ENV: "production",
        AUTH_DEV_MAILBOX: "true",
        SESSION_COOKIE_SECURE: "true",
      }),
    ).toThrow(/AUTH_DEV_MAILBOX/);
    expect(() =>
      parseApiEnv({
        NODE_ENV: "production",
        AUTH_DEV_MAILBOX: "false",
        SESSION_COOKIE_SECURE: "false",
      }),
    ).toThrow(/SESSION_COOKIE_SECURE/);
    const production = parseApiEnv({
      NODE_ENV: "production",
      AUTH_DEV_MAILBOX: "false",
      SESSION_COOKIE_SECURE: "true",
    });
    expect(production.NODE_ENV).toBe("production");
    expect(production.SESSION_COOKIE_SECURE).toBe(true);
  });
});
