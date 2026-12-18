import { createHash, randomBytes, randomUUID } from "node:crypto";
import {
  AppError,
  loginInputSchema,
  passwordResetRequestSchema,
  passwordResetSchema,
  registerInputSchema,
  tokenInputSchema,
  type AuthSession,
  type AuthUser,
  type EmailVerificationResult,
  type LoginResult,
  type PasswordResetResult,
  type RegisterResult,
  type VerificationDelivery,
} from "@tbd/contracts";
import type { Logger } from "@tbd/observability";
import type { ZodType } from "zod";
import type { EmailDelivery, EmailDeliveryOutcome } from "./email-delivery.js";
import { hashPassword, verifyPassword } from "./password.js";
import {
  toPublicSession,
  toPublicUser,
  type AuthRepository,
  type EmailTokenPurpose,
  type EmailTokenRecord,
  type SessionRecord,
  type UserRecord,
} from "./repository.js";

export interface AuthEngineOptions {
  repository: AuthRepository;
  emailDelivery: EmailDelivery;
  logger: Logger;
  now?: () => Date;
  sessionTtlHours?: number;
  verificationTtlHours?: number;
  resetTtlHours?: number;
  maxFailedLogins?: number;
  lockMinutes?: number;
}

export interface InternalLoginResult extends LoginResult {
  /** Raw session token for the HttpOnly cookie. Never put in a response body or log. */
  sessionToken: string;
}

export interface SessionResult {
  user: AuthUser;
  session: AuthSession;
}

function parseInput<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const issues = result.error.issues
    .slice(0, 5)
    .map((issue) => `${issue.path.join(".") || "input"}: ${issue.message}`)
    .join("; ");
  throw new AppError("VALIDATION_ERROR", issues || "Invalid input");
}

function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function randomToken(): string {
  return randomBytes(32).toString("base64url");
}

function isExpired(expiresAt: string, nowMs: number): boolean {
  return Date.parse(expiresAt) <= nowMs;
}

/**
 * Account/session lifecycle for Stage 01. This is standard application auth
 * (password hash, opaque session cookie) and is not content/E2EE cryptography.
 */
export class AuthEngine {
  private readonly repository: AuthRepository;
  private readonly emailDelivery: EmailDelivery;
  private readonly logger: Logger;
  private readonly now: () => Date;
  private readonly sessionTtlMs: number;
  private readonly verificationTtlMs: number;
  private readonly resetTtlMs: number;
  private readonly maxFailedLogins: number;
  private readonly lockMs: number;
  private dummyHashPromise: Promise<string> | null = null;

  constructor(options: AuthEngineOptions) {
    this.repository = options.repository;
    this.emailDelivery = options.emailDelivery;
    this.logger = options.logger;
    this.now = options.now ?? (() => new Date());
    this.sessionTtlMs = (options.sessionTtlHours ?? 24) * 60 * 60 * 1000;
    this.verificationTtlMs = (options.verificationTtlHours ?? 24) * 60 * 60 * 1000;
    this.resetTtlMs = (options.resetTtlHours ?? 1) * 60 * 60 * 1000;
    this.maxFailedLogins = options.maxFailedLogins ?? 5;
    this.lockMs = (options.lockMinutes ?? 15) * 60 * 1000;
  }

  async register(input: unknown): Promise<RegisterResult> {
    const parsed = parseInput(registerInputSchema, input);
    if (await this.repository.getUserByEmail(parsed.email)) {
      throw new AppError("EMAIL_ALREADY_REGISTERED", "An account with this email already exists");
    }
    const now = this.now();
    const timestamp = now.toISOString();
    const user: UserRecord = {
      id: randomUUID(),
      email: parsed.email,
      displayName: parsed.displayName,
      passwordHash: await hashPassword(parsed.password),
      role: "user",
      emailVerified: false,
      failedLoginAttempts: 0,
      lockedUntil: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    await this.repository.createUser(user);
    const outcome = await this.sendVerification(user);
    this.logger.info("auth.register.created", { userId: user.id, delivery: outcome.delivered });
    return {
      user: toPublicUser(user),
      verification: this.verificationDelivery(outcome),
    };
  }

  async verifyEmail(input: unknown): Promise<EmailVerificationResult> {
    const { token } = parseInput(tokenInputSchema, input);
    const nowMs = this.now().getTime();
    const record = await this.repository.getEmailTokenByHash(sha256Hex(token), "verify-email");
    if (!record || record.usedAt || isExpired(record.expiresAt, nowMs)) {
      throw new AppError("TOKEN_INVALID", "Verification token is invalid or expired");
    }
    const user = await this.repository.getUserById(record.userId);
    if (!user) throw new AppError("TOKEN_INVALID", "Verification token is invalid or expired");
    user.emailVerified = true;
    user.updatedAt = new Date(nowMs).toISOString();
    await this.repository.updateUser(user);
    record.usedAt = user.updatedAt;
    await this.repository.updateEmailToken(record);
    this.logger.info("auth.email.verified", { userId: user.id });
    return { user: toPublicUser(user) };
  }

  async resendVerification(input: unknown): Promise<VerificationDelivery> {
    const parsed = parseInput(
      passwordResetRequestSchema,
      input,
    );
    const user = await this.repository.getUserByEmail(parsed.email);
    if (!user || user.emailVerified) {
      // Generic response avoids account enumeration.
      const available = this.emailDelivery.available;
      return {
        deliveryAvailable: available,
        message: available
          ? "If the account exists and is unverified, a verification email was sent."
          : "Email delivery is not configured in Stage 01.",
      };
    }
    const outcome = await this.sendVerification(user);
    return this.verificationDelivery(outcome);
  }

  async login(input: unknown, userAgent?: string | null): Promise<InternalLoginResult> {
    const parsed = parseInput(loginInputSchema, input);
    const user = await this.repository.getUserByEmail(parsed.email);
    const now = this.now();
    const nowMs = now.getTime();
    if (!user) {
      // Perform comparable password work to reduce account-existence timing signal.
      this.dummyHashPromise ??= hashPassword("dummy-password-not-a-real-account");
      await verifyPassword(parsed.password, await this.dummyHashPromise);
      throw new AppError("INVALID_CREDENTIALS", "Email or password is incorrect");
    }

    if (user.lockedUntil && Date.parse(user.lockedUntil) > nowMs) {
      throw new AppError("ACCOUNT_LOCKED", "Too many failed attempts. Try again later.", {
        retryable: true,
      });
    }
    if (user.lockedUntil && Date.parse(user.lockedUntil) <= nowMs) {
      user.failedLoginAttempts = 0;
      user.lockedUntil = null;
    }

    const passwordOk = await verifyPassword(parsed.password, user.passwordHash);
    if (!passwordOk) {
      user.failedLoginAttempts += 1;
      const locked = user.failedLoginAttempts >= this.maxFailedLogins;
      if (locked) {
        user.lockedUntil = new Date(nowMs + this.lockMs).toISOString();
      }
      user.updatedAt = now.toISOString();
      await this.repository.updateUser(user);
      this.logger.warn("auth.login.failed", { userId: user.id, locked });
      if (locked) {
        throw new AppError("ACCOUNT_LOCKED", "Too many failed attempts. Try again later.", {
          retryable: true,
        });
      }
      throw new AppError("INVALID_CREDENTIALS", "Email or password is incorrect");
    }

    if (!user.emailVerified) {
      throw new AppError("EMAIL_NOT_VERIFIED", "Email address is not verified yet");
    }

    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
    user.updatedAt = now.toISOString();
    await this.repository.updateUser(user);

    const sessionToken = randomToken();
    const timestamp = now.toISOString();
    const session: SessionRecord = {
      id: randomUUID(),
      userId: user.id,
      tokenHash: sha256Hex(sessionToken),
      createdAt: timestamp,
      lastSeenAt: timestamp,
      expiresAt: new Date(nowMs + this.sessionTtlMs).toISOString(),
      userAgent: userAgent ? userAgent.slice(0, 300) : null,
      revokedAt: null,
    };
    await this.repository.createSession(session);
    this.logger.info("auth.login.succeeded", { userId: user.id, sessionId: session.id });
    return {
      user: toPublicUser(user),
      session: toPublicSession(session, true),
      sessionToken,
    };
  }

  async getSession(token: string | undefined): Promise<SessionResult | null> {
    if (!token) return null;
    const now = this.now();
    const nowMs = now.getTime();
    const session = await this.repository.getSessionByTokenHash(sha256Hex(token));
    if (!session || session.revokedAt || isExpired(session.expiresAt, nowMs)) return null;
    const user = await this.repository.getUserById(session.userId);
    if (!user || !user.emailVerified) return null;
    session.lastSeenAt = now.toISOString();
    await this.repository.updateSession(session);
    return { user: toPublicUser(user), session: toPublicSession(session, true) };
  }

  async logout(token: string | undefined): Promise<void> {
    if (!token) return;
    const session = await this.repository.getSessionByTokenHash(sha256Hex(token));
    if (!session || session.revokedAt) return;
    session.revokedAt = this.now().toISOString();
    await this.repository.updateSession(session);
    this.logger.info("auth.logout", { userId: session.userId, sessionId: session.id });
  }

  async listSessions(userId: string, currentToken?: string): Promise<AuthSession[]> {
    const nowMs = this.now().getTime();
    const currentHash = currentToken ? sha256Hex(currentToken) : null;
    const sessions = await this.repository.listSessionsByUser(userId);
    return sessions
      .filter((session) => !session.revokedAt && !isExpired(session.expiresAt, nowMs))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((session) =>
        toPublicSession(session, currentHash !== null && session.tokenHash === currentHash),
      );
  }

  async revokeSession(userId: string, sessionId: string): Promise<void> {
    const sessions = await this.repository.listSessionsByUser(userId);
    const session = sessions.find((item) => item.id === sessionId);
    if (!session || session.revokedAt) {
      throw new AppError("NOT_FOUND", "Session not found");
    }
    session.revokedAt = this.now().toISOString();
    await this.repository.updateSession(session);
    this.logger.info("auth.session.revoked", { userId, sessionId });
  }

  async requestPasswordReset(input: unknown): Promise<PasswordResetResult> {
    const parsed = parseInput(passwordResetRequestSchema, input);
    const user = await this.repository.getUserByEmail(parsed.email);
    let delivered = false;
    if (user) {
      const token = await this.createEmailToken(user.id, "reset-password", this.resetTtlMs);
      const outcome = await this.trySend(() =>
        this.emailDelivery.sendPasswordResetEmail({
          to: user.email,
          purpose: "reset-password",
          token: token.raw,
          expiresAt: token.expiresAt,
        }),
      );
      delivered = outcome.delivered;
    }
    // Always accept to avoid account enumeration.
    return { accepted: true, deliveryAvailable: this.emailDelivery.available && delivered };
  }

  async resetPassword(input: unknown): Promise<void> {
    const parsed = parseInput(passwordResetSchema, input);
    const now = this.now();
    const nowMs = now.getTime();
    const hashedToken = sha256Hex(parsed.token);
    const record = await this.repository.getEmailTokenByHash(hashedToken, "reset-password");
    if (!record || record.usedAt || isExpired(record.expiresAt, nowMs)) {
      throw new AppError("TOKEN_INVALID", "Reset token is invalid or expired");
    }
    const user = await this.repository.getUserById(record.userId);
    if (!user) throw new AppError("TOKEN_INVALID", "Reset token is invalid or expired");
    user.passwordHash = await hashPassword(parsed.newPassword);
    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
    user.updatedAt = now.toISOString();
    await this.repository.updateUser(user);
    record.usedAt = user.updatedAt;
    await this.repository.updateEmailToken(record);

    // Password reset revokes existing sessions. It does not recover E2EE data
    // (no E2EE key lifecycle exists in Stage 01).
    const sessions = await this.repository.listSessionsByUser(user.id);
    for (const session of sessions) {
      if (!session.revokedAt) {
        session.revokedAt = user.updatedAt;
        await this.repository.updateSession(session);
      }
    }
    this.logger.info("auth.password.reset", { userId: user.id });
  }

  private async createEmailToken(
    userId: string,
    purpose: EmailTokenPurpose,
    ttlMs: number,
  ): Promise<{ raw: string; expiresAt: string }> {
    const now = this.now();
    const raw = randomToken();
    const record: EmailTokenRecord = {
      id: randomUUID(),
      userId,
      tokenHash: sha256Hex(raw),
      purpose,
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + ttlMs).toISOString(),
      usedAt: null,
    };
    await this.repository.createEmailToken(record);
    return { raw, expiresAt: record.expiresAt };
  }

  private async sendVerification(user: UserRecord): Promise<EmailDeliveryOutcome> {
    const token = await this.createEmailToken(user.id, "verify-email", this.verificationTtlMs);
    return this.trySend(() =>
      this.emailDelivery.sendVerificationEmail({
        to: user.email,
        purpose: "verify-email",
        token: token.raw,
        expiresAt: token.expiresAt,
      }),
    );
  }

  private async trySend(send: () => Promise<EmailDeliveryOutcome>): Promise<EmailDeliveryOutcome> {
    try {
      return await send();
    } catch (error) {
      this.logger.warn("auth.email.delivery_failed", { error });
      return { delivered: false, reason: "delivery-failed" };
    }
  }

  private verificationDelivery(outcome: EmailDeliveryOutcome): VerificationDelivery {
    if (outcome.delivered) {
      return {
        deliveryAvailable: true,
        message: "Email verifikasi sudah dikirim ke alamat tersebut.",
      };
    }
    return {
      deliveryAvailable: false,
      message:
        "Email delivery belum dikonfigurasi di Stage 01. Gunakan alat pengujian lokal untuk verifikasi.",
    };
  }
}
