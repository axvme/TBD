import { z } from "zod";

/**
 * Public browser configuration only. VITE_* values are embedded in the client
 * bundle, so secrets, tokens, and private keys must never be placed here.
 */
export const webEnvSchema = z.object({
  VITE_APP_ENV: z.enum(["development", "test", "production"]).default("development"),
  VITE_API_BASE_URL: z.string().url().default("http://localhost:3001"),
});

export type WebConfig = z.infer<typeof webEnvSchema>;

export function parseWebEnv(raw: Record<string, unknown>): WebConfig {
  const result = webEnvSchema.safeParse(raw);
  if (result.success) return result.data;
  const issues = result.error.issues
    .slice(0, 5)
    .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid web environment: ${issues}`);
}

export const webConfig: WebConfig = parseWebEnv({
  VITE_APP_ENV: import.meta.env.VITE_APP_ENV,
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
});
