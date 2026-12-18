import { z } from "zod";

export const documentFormatSchema = z.enum(["rich-text", "markdown", "plain-text"]);
export type DocumentFormat = z.infer<typeof documentFormatSchema>;

/**
 * Local data scope. Guest data stays on the device. Account data is scoped to
 * an authenticated account ID. Stage 01 does not upload content to any server.
 */
export const ownerScopeSchema = z.union([
  z.literal("guest"),
  z.string().regex(/^account:[A-Za-z0-9_-]{1,128}$/, "Invalid account scope"),
]);
export type OwnerScope = z.infer<typeof ownerScopeSchema>;

export const entityIdSchema = z.string().min(1).max(128);
export const isoDateTimeSchema = z.string().datetime({ offset: true });

export const documentSchema = z.object({
  id: entityIdSchema,
  projectId: entityIdSchema.nullable(),
  title: z.string().trim().min(1).max(200),
  format: documentFormatSchema,
  /** Local plaintext content on this device only. Never sent to a server in Stage 01. */
  content: z.string().max(2_000_000),
  ownerScope: ownerScopeSchema,
  version: z.number().int().min(1),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});

export type WorkspaceDocument = z.infer<typeof documentSchema>;

export const createDocumentInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  format: documentFormatSchema.default("plain-text"),
  content: z.string().max(2_000_000).default(""),
  projectId: entityIdSchema.nullable().default(null),
});

export type CreateDocumentInput = z.input<typeof createDocumentInputSchema>;

export const updateDocumentInputSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: z.string().max(2_000_000).optional(),
  projectId: entityIdSchema.nullable().optional(),
  baseVersion: z.number().int().min(1),
});

export type UpdateDocumentInput = z.input<typeof updateDocumentInputSchema>;
