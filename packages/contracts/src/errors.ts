import { z } from "zod";

/**
 * Stable, vendor-neutral error codes. Messages shown to users must stay safe:
 * never include plaintext content, tokens, secrets, or stack traces.
 */
export const appErrorCodeSchema = z.enum([
  "VALIDATION_ERROR",
  "NOT_FOUND",
  "CONFLICT",
  "UNAUTHORIZED",
  "FORBIDDEN",
  "INVALID_CREDENTIALS",
  "EMAIL_NOT_VERIFIED",
  "EMAIL_ALREADY_REGISTERED",
  "EMAIL_DELIVERY_UNAVAILABLE",
  "ACCOUNT_LOCKED",
  "SESSION_EXPIRED",
  "TOKEN_INVALID",
  "GOOGLE_SIGN_IN_NOT_CONFIGURED",
  "RATE_LIMITED",
  "STORAGE_UNAVAILABLE",
  "LOCAL_DATABASE_ERROR",
  "MIGRATION_FAILED",
  "MIGRATION_CONFLICT",
  "NOT_IMPLEMENTED",
  "INTERNAL_ERROR",
]);

export type AppErrorCode = z.infer<typeof appErrorCodeSchema>;

export const appErrorSchema = z.object({
  code: appErrorCodeSchema,
  message: z.string().min(1).max(500),
  correlationId: z.string().min(1).max(128).optional(),
  retryable: z.boolean().default(false),
});

export type AppErrorPayload = z.infer<typeof appErrorSchema>;

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly status: number;
  readonly retryable: boolean;
  readonly correlationId: string | undefined;

  constructor(
    code: AppErrorCode,
    message: string,
    options: { status?: number; retryable?: boolean; correlationId?: string } = {},
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = options.status ?? defaultStatusForErrorCode(code);
    this.retryable = options.retryable ?? false;
    this.correlationId = options.correlationId;
  }

  toPayload(): AppErrorPayload {
    return {
      code: this.code,
      message: this.message,
      retryable: this.retryable,
      ...(this.correlationId ? { correlationId: this.correlationId } : {}),
    };
  }
}

export function defaultStatusForErrorCode(code: AppErrorCode): number {
  switch (code) {
    case "VALIDATION_ERROR":
      return 400;
    case "UNAUTHORIZED":
    case "INVALID_CREDENTIALS":
    case "SESSION_EXPIRED":
    case "TOKEN_INVALID":
    case "EMAIL_NOT_VERIFIED":
      return 401;
    case "FORBIDDEN":
      return 403;
    case "NOT_FOUND":
      return 404;
    case "CONFLICT":
    case "EMAIL_ALREADY_REGISTERED":
    case "MIGRATION_CONFLICT":
      return 409;
    case "ACCOUNT_LOCKED":
    case "RATE_LIMITED":
      return 429;
    case "GOOGLE_SIGN_IN_NOT_CONFIGURED":
    case "NOT_IMPLEMENTED":
      return 501;
    case "EMAIL_DELIVERY_UNAVAILABLE":
    case "STORAGE_UNAVAILABLE":
    case "LOCAL_DATABASE_ERROR":
    case "MIGRATION_FAILED":
      return 503;
    case "INTERNAL_ERROR":
      return 500;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
