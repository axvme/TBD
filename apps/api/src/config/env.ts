import { z } from "zod";

const optionalNonEmpty = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().optional(),
);

const booleanString = (defaultValue: "true" | "false") =>
  z
    .enum(["true", "false"])
    .default(defaultValue)
    .transform((value) => value === "true");

export const apiEnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    API_HOST: z.string().min(1).max(255).default("127.0.0.1"),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
    CORS_ORIGIN: z.string().url().default("http://localhost:5173"),
    SESSION_COOKIE_NAME: z
      .string()
      .regex(/^[A-Za-z0-9_-]{1,64}$/)
      .default("tbd_session"),
    SESSION_COOKIE_SECURE: booleanString("false"),
    SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(720).default(24),
    DATABASE_URL: optionalNonEmpty,
    AUTH_EMAIL_DELIVERY_MODE: z.literal("disabled").default("disabled"),
    AUTH_DEV_MAILBOX: booleanString("false"),
    AUTH_GOOGLE_CLIENT_ID: optionalNonEmpty,
    AUTH_GOOGLE_CLIENT_SECRET: optionalNonEmpty,
  })
  .superRefine((value, ctx) => {
    if (value.NODE_ENV === "production" && value.AUTH_DEV_MAILBOX) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["AUTH_DEV_MAILBOX"],
        message: "must be false in production",
      });
    }
    if (value.NODE_ENV === "production" && !value.SESSION_COOKIE_SECURE) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["SESSION_COOKIE_SECURE"],
        message: "must be true in production",
      });
    }
  });

export type ApiConfig = z.infer<typeof apiEnvSchema>;

/**
 * Parses API environment variables. Error messages list variable names and
 * rules only; raw values are never included.
 */
export function parseApiEnv(raw: Record<string, string | undefined>): ApiConfig {
  const result = apiEnvSchema.safeParse(raw);
  if (result.success) return result.data;
  const issues = result.error.issues
    .slice(0, 10)
    .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid API environment: ${issues}`);
}

export function loadApiEnv(env: NodeJS.ProcessEnv = process.env): ApiConfig {
  const raw: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(env)) {
    raw[key] = value;
  }
  return parseApiEnv(raw);
}
