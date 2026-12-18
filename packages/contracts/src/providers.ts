import { z } from "zod";

/**
 * Neutral adapter contracts for external storage, OAuth, and AI providers.
 * Stage 01 only defines the boundaries. No provider adapter is implemented or
 * claimed to work until its stage and live tests complete.
 */
export const storageProviderIdSchema = z.enum([
  "google-drive",
  "microsoft-onedrive",
  "dropbox",
  "nextcloud",
]);
export type StorageProviderId = z.infer<typeof storageProviderIdSchema>;

export const storageModeSchema = z.enum(["encrypted-workspace", "general-file-access"]);
export type StorageMode = z.infer<typeof storageModeSchema>;

export const providerConnectionStatusSchema = z.enum([
  "disconnected",
  "connecting",
  "connected",
  "expired",
  "error",
]);
export type ProviderConnectionStatus = z.infer<typeof providerConnectionStatusSchema>;

export const providerFileMetadataSchema = z.object({
  id: z.string().min(1).max(256),
  name: z.string().min(1).max(500),
  path: z.string().max(2000).optional(),
  mimeType: z.string().max(200).optional(),
  sizeBytes: z.number().int().nonnegative().optional(),
  modifiedAt: z.string().datetime({ offset: true }).optional(),
  isFolder: z.boolean().default(false),
});
export type ProviderFileMetadata = z.infer<typeof providerFileMetadataSchema>;

export const providerCapabilitiesSchema = z.object({
  provider: storageProviderIdSchema,
  mode: storageModeSchema,
  supportsDownload: z.boolean(),
  supportsSimpleUpload: z.boolean(),
  supportsResumableUpload: z.boolean(),
  supportsMove: z.boolean(),
  supportsChangeCursor: z.boolean(),
  supportsRevoke: z.boolean(),
  maxUploadBytes: z.number().int().positive().optional(),
});
export type ProviderCapabilities = z.infer<typeof providerCapabilitiesSchema>;

export class ProviderNotImplementedError extends Error {
  readonly code = "PROVIDER_NOT_IMPLEMENTED";
  constructor(provider: StorageProviderId) {
    super(`Provider adapter is not implemented in Stage 01: ${provider}`);
    this.name = "ProviderNotImplementedError";
  }
}

export interface ProviderUploadInput {
  name: string;
  parentPath?: string;
  mimeType: string;
  data: Blob;
  resumable?: boolean;
}

export interface ProviderChangePage {
  cursor: string | null;
  changes: Array<{ fileId: string; deleted: boolean; metadata?: ProviderFileMetadata }>;
}

/** Storage provider boundary from ADR-0005. Not implemented in Stage 01. */
export interface StorageProviderAdapter {
  readonly provider: StorageProviderId;
  readonly mode: StorageMode;
  capabilities(): Promise<ProviderCapabilities>;
  list(parentPath: string): Promise<ProviderFileMetadata[]>;
  getMetadata(fileId: string): Promise<ProviderFileMetadata>;
  download(fileId: string): Promise<Blob>;
  upload(input: ProviderUploadInput): Promise<ProviderFileMetadata>;
  update(fileId: string, input: ProviderUploadInput): Promise<ProviderFileMetadata>;
  delete(fileId: string): Promise<void>;
  changes(cursor: string | null): Promise<ProviderChangePage>;
  connect(): Promise<void>;
  refresh(): Promise<void>;
  revoke(): Promise<void>;
}

export const oauthProviderIdSchema = z.enum([
  "google",
  "microsoft",
  "dropbox",
  "nextcloud",
]);
export type OAuthProviderId = z.infer<typeof oauthProviderIdSchema>;

export const oauthStatusSchema = z.enum(["not-configured", "configured", "connected"]);
export type OAuthStatus = z.infer<typeof oauthStatusSchema>;

/** OAuth boundary. Google is intentionally not configured in Stage 01. */
export interface OAuthAdapter {
  readonly provider: OAuthProviderId;
  status(): Promise<{ status: OAuthStatus; reason?: string }>;
  createAuthorizationUrl(input: { state: string; codeChallenge?: string }): Promise<string>;
  exchangeCode(input: { code: string; codeVerifier?: string }): Promise<{ accountId: string }>;
}

export const aiCapabilitySchema = z.enum(["chat", "edit", "agent", "tools", "streaming"]);
export type AiCapability = z.infer<typeof aiCapabilitySchema>;

export interface AiProviderRequest {
  model: string;
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
  signal?: AbortSignal;
}

export interface AiProviderResponse {
  content: string;
  model: string;
  usage?: { inputTokens?: number; outputTokens?: number };
}

/**
 * AI provider boundary. Stage 01 does not implement or enable any AI provider.
 * Callers must pass only content for which explicit plaintext consent exists
 * once E2EE and the consent boundary are implemented.
 */
export interface AiProviderAdapter {
  readonly providerId: string;
  capabilities(): readonly AiCapability[];
  complete(request: AiProviderRequest): Promise<AiProviderResponse>;
  stream(request: AiProviderRequest): AsyncIterable<string>;
}
