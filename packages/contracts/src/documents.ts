import { z } from "zod";

export const documentFormatSchema = z.enum(["rich-text", "markdown", "plain-text", "code"]);
export type DocumentFormat = z.infer<typeof documentFormatSchema>;

/** Notepad formats are edited in Notepad; "code" documents open in the Code Editor. */
export type NotepadFormat = Exclude<DocumentFormat, "code">;

/**
 * Local data scope. Guest data stays on the device. Account data is scoped to
 * an authenticated account ID. Content is never uploaded to a server in Stage 02.
 */
export const ownerScopeSchema = z.union([
  z.literal("guest"),
  z.string().regex(/^account:[A-Za-z0-9_-]{1,128}$/, "Invalid account scope"),
]);
export type OwnerScope = z.infer<typeof ownerScopeSchema>;

export const entityIdSchema = z.string().min(1).max(128);
export const isoDateTimeSchema = z.string().datetime({ offset: true });

/**
 * Language identifiers come from the local language registry. "plaintext" is
 * the safe fallback for unsupported or unknown text files.
 */
export const documentLanguageSchema = z.string().trim().min(1).max(40);
export type DocumentLanguageId = z.infer<typeof documentLanguageSchema>;

export const documentSchema = z.object({
  id: entityIdSchema,
  projectId: entityIdSchema.nullable(),
  title: z.string().trim().min(1).max(200),
  format: documentFormatSchema,
  /** Local plaintext content on this device only. Stored exactly as edited. */
  content: z.string().max(2_000_000),
  /** Language hint for the editor/highlighting. Notepad formats use "plaintext". */
  language: documentLanguageSchema.default("plaintext"),
  favorite: z.boolean().default(false),
  /** Last time the document was opened, used by Recent. */
  lastOpenedAt: isoDateTimeSchema.nullable().default(null),
  /** Soft-delete marker. Non-null records are in the local trash. */
  deletedAt: isoDateTimeSchema.nullable().default(null),
  /** Original imported filename, kept for unknown/unsupported text backups. */
  originalFilename: z.string().trim().min(1).max(255).nullable().default(null),
  /** True when the imported format was not recognised; content is never converted. */
  unsupportedFormat: z.boolean().default(false),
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
  language: documentLanguageSchema.default("plaintext"),
  favorite: z.boolean().default(false),
  originalFilename: z.string().trim().min(1).max(255).nullable().default(null),
  unsupportedFormat: z.boolean().default(false),
});

export type CreateDocumentInput = z.input<typeof createDocumentInputSchema>;

export const updateDocumentInputSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: z.string().max(2_000_000).optional(),
  language: documentLanguageSchema.optional(),
  favorite: z.boolean().optional(),
  projectId: entityIdSchema.nullable().optional(),
  originalFilename: z.string().trim().min(1).max(255).nullable().optional(),
  unsupportedFormat: z.boolean().optional(),
  baseVersion: z.number().int().min(1),
});

export type UpdateDocumentInput = z.input<typeof updateDocumentInputSchema>;
