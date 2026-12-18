import { AppError } from "@tbd/contracts";
import type { z, ZodError, ZodTypeAny } from "zod";

export function parseOrThrow<TSchema extends ZodTypeAny>(schema: TSchema, input: unknown): z.output<TSchema> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  throw validationError(result.error);
}

export function validationError(error: ZodError): AppError {
  const summary = error.issues
    .slice(0, 5)
    .map((issue) => `${issue.path.join(".") || "input"}: ${issue.message}`)
    .join("; ");
  return new AppError("VALIDATION_ERROR", summary || "Invalid input");
}

export function toLocalDbError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  return new AppError("LOCAL_DATABASE_ERROR", "Local database operation failed", {
    retryable: true,
  });
}
