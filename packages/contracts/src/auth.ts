import { z } from "zod";
import { isoDateTimeSchema } from "./documents.js";

export const emailSchema = z.string().trim().toLowerCase().email().max(254);
export const passwordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters")
  .max(128, "Password must be at most 128 characters");

export const userRoleSchema = z.enum(["user", "admin", "owner"]);
export type UserRole = z.infer<typeof userRoleSchema>;

export const authUserSchema = z.object({
  id: z.string().min(1).max(128),
  email: emailSchema,
  displayName: z.string().trim().min(1).max(120),
  role: userRoleSchema,
  emailVerified: z.boolean(),
  createdAt: isoDateTimeSchema,
});
export type AuthUser = z.infer<typeof authUserSchema>;

export const authSessionSchema = z.object({
  id: z.string().min(1).max(128),
  userId: z.string().min(1).max(128),
  createdAt: isoDateTimeSchema,
  expiresAt: isoDateTimeSchema,
  lastSeenAt: isoDateTimeSchema,
  userAgent: z.string().max(300).nullable(),
  current: z.boolean().optional(),
});
export type AuthSession = z.infer<typeof authSessionSchema>;

export const registerInputSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  displayName: z.string().trim().min(1).max(120),
});
export type RegisterInput = z.infer<typeof registerInputSchema>;

export const loginInputSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

export const passwordResetRequestSchema = z.object({
  email: emailSchema,
});
export type PasswordResetRequest = z.infer<typeof passwordResetRequestSchema>;

export const passwordResetSchema = z.object({
  token: z.string().min(16).max(256),
  newPassword: passwordSchema,
});
export type PasswordResetInput = z.infer<typeof passwordResetSchema>;

export const tokenInputSchema = z.object({
  token: z.string().min(16).max(256),
});

export const verificationDeliverySchema = z.object({
  deliveryAvailable: z.boolean(),
  message: z.string().min(1).max(300),
});
export type VerificationDelivery = z.infer<typeof verificationDeliverySchema>;

export const registerResultSchema = z.object({
  user: authUserSchema,
  verification: verificationDeliverySchema,
});
export type RegisterResult = z.infer<typeof registerResultSchema>;

export const loginResultSchema = z.object({
  user: authUserSchema,
  session: authSessionSchema,
});
export type LoginResult = z.infer<typeof loginResultSchema>;

export interface PasswordResetResult {
  accepted: boolean;
  deliveryAvailable: boolean;
}

export interface EmailVerificationResult {
  user: AuthUser;
}

/**
 * Vendor-neutral client-facing authentication contract. Implementations may
 * use a Fastify backend, another self-hosted service, or a future managed
 * provider without changing feature code. Session secrets are never returned
 * through this interface; browser sessions use HttpOnly cookies.
 */
export interface AuthService {
  getSession(): Promise<LoginResult | null>;
  register(input: RegisterInput): Promise<RegisterResult>;
  verifyEmail(input: { token: string }): Promise<EmailVerificationResult>;
  resendVerification(input: { email: string }): Promise<VerificationDelivery>;
  login(input: LoginInput): Promise<LoginResult>;
  logout(): Promise<void>;
  requestPasswordReset(input: PasswordResetRequest): Promise<PasswordResetResult>;
  resetPassword(input: PasswordResetInput): Promise<void>;
  listSessions(): Promise<AuthSession[]>;
  revokeSession(sessionId: string): Promise<void>;
  startGoogleSignIn(): Promise<never>;
}
