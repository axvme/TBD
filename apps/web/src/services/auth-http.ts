import {
  authSessionSchema,
  authUserSchema,
  registerResultSchema,
  verificationDeliverySchema,
  type AuthService,
  type AuthSession,
  type EmailVerificationResult,
  type LoginInput,
  type LoginResult,
  type PasswordResetInput,
  type PasswordResetRequest,
  type PasswordResetResult,
  type RegisterInput,
  type RegisterResult,
  type VerificationDelivery,
} from "@tbd/contracts";
import { z } from "zod";

export class AuthApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status = 0) {
    super(message);
    this.name = "AuthApiError";
    this.code = code;
    this.status = status;
  }
}

const errorPayloadSchema = z.object({
  code: z.string().min(1).max(80),
  message: z.string().min(1).max(500),
});

const loginResultSchema = z.object({
  user: authUserSchema,
  session: authSessionSchema,
});

const sessionsResultSchema = z.object({
  sessions: z.array(authSessionSchema),
});

const passwordResetRequestResultSchema = z.object({
  accepted: z.boolean(),
  deliveryAvailable: z.boolean(),
});

export interface HttpAuthServiceOptions {
  /** Test seam only; production uses global fetch. */
  fetchImpl?: typeof fetch;
}

/**
 * Vendor-neutral AuthService implementation for the TBD Fastify API.
 * Uses HttpOnly cookies (credentials: "include"); never stores bearer tokens
 * in localStorage or returns them to feature code.
 */
export class HttpAuthService implements AuthService {
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(baseUrl: string, options: HttpAuthServiceOptions = {}) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.fetchImpl = options.fetchImpl ?? ((...args) => globalThis.fetch(...args));
  }

  private async request<T>(
    path: string,
    init: RequestInit,
    schema: z.ZodType<T>,
    allowUnauthorized = false,
  ): Promise<T> {
    let response: Response;
    try {
      response = await this.fetchImpl(`${this.baseUrl}${path}`, {
        ...init,
        credentials: "include",
        headers: {
          Accept: "application/json",
          ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
          ...(init.headers ?? {}),
        },
      });
    } catch {
      throw new AuthApiError(
        "NETWORK_ERROR",
        "Layanan akun tidak dapat dihubungi. Periksa koneksi atau jalankan API lokal.",
      );
    }

    if (response.status === 204) {
      return schema.parse(undefined);
    }

    let payload: unknown = null;
    const text = await response.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      const parsedError = errorPayloadSchema.safeParse(payload);
      if (allowUnauthorized && response.status === 401 && parsedError.success) {
        if (parsedError.data.code === "UNAUTHORIZED" || parsedError.data.code === "SESSION_EXPIRED") {
          return schema.parse(null);
        }
      }
      if (parsedError.success) {
        throw new AuthApiError(parsedError.data.code, parsedError.data.message, response.status);
      }
      throw new AuthApiError(
        "UNKNOWN_ERROR",
        "Permintaan akun gagal. Coba lagi.",
        response.status,
      );
    }

    try {
      return schema.parse(payload);
    } catch {
      throw new AuthApiError("INVALID_RESPONSE", "Respons layanan akun tidak valid.", response.status);
    }
  }

  async getSession(): Promise<LoginResult | null> {
    const schema = z.union([loginResultSchema, z.null()]);
    return this.request("/api/auth/me", { method: "GET" }, schema, true);
  }

  async register(input: RegisterInput): Promise<RegisterResult> {
    return this.request(
      "/api/auth/register",
      { method: "POST", body: JSON.stringify(input) },
      registerResultSchema,
    );
  }

  async verifyEmail(input: { token: string }): Promise<EmailVerificationResult> {
    const schema = z.object({ user: authUserSchema });
    const result = await this.request(
      "/api/auth/verify-email",
      { method: "POST", body: JSON.stringify(input) },
      schema,
    );
    return result;
  }

  async resendVerification(input: { email: string }): Promise<VerificationDelivery> {
    return this.request(
      "/api/auth/resend-verification",
      { method: "POST", body: JSON.stringify(input) },
      verificationDeliverySchema,
    );
  }

  async login(input: LoginInput): Promise<LoginResult> {
    return this.request(
      "/api/auth/login",
      { method: "POST", body: JSON.stringify(input) },
      loginResultSchema,
    );
  }

  async logout(): Promise<void> {
    await this.request("/api/auth/logout", { method: "POST" }, z.void());
  }

  async requestPasswordReset(input: PasswordResetRequest): Promise<PasswordResetResult> {
    return this.request(
      "/api/auth/password/forgot",
      { method: "POST", body: JSON.stringify(input) },
      passwordResetRequestResultSchema,
    );
  }

  async resetPassword(input: PasswordResetInput): Promise<void> {
    await this.request(
      "/api/auth/password/reset",
      { method: "POST", body: JSON.stringify(input) },
      z.unknown(),
    );
  }

  async listSessions(): Promise<AuthSession[]> {
    const result = await this.request("/api/auth/sessions", { method: "GET" }, sessionsResultSchema);
    return result.sessions;
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.request(
      `/api/auth/sessions/${encodeURIComponent(sessionId)}/revoke`,
      { method: "POST" },
      z.void(),
    );
  }

  async startGoogleSignIn(): Promise<never> {
    await this.request("/api/auth/google", { method: "POST" }, z.unknown());
    // Even if a server responded unexpectedly, never pretend a live provider login succeeded.
    throw new AuthApiError(
      "GOOGLE_SIGN_IN_NOT_CONFIGURED",
      "Google Sign-In belum dikonfigurasi pada Stage 01.",
      501,
    );
  }
}

