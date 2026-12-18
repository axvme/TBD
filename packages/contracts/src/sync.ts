import { z } from "zod";
import { entityIdSchema, isoDateTimeSchema, ownerScopeSchema } from "./documents.js";

/** Canonical storage/sync statuses from PRD 10.5 and Technical Architecture 7.5. */
export const syncStatusSchema = z.enum([
  "Saved Locally",
  "Saving",
  "Pending Sync",
  "Syncing",
  "Synced",
  "Sync Error",
  "Conflict Detected",
]);
export type SyncStatus = z.infer<typeof syncStatusSchema>;

/** Connectivity is separate from storage/sync status. */
export const connectivitySchema = z.enum(["online", "offline"]);
export type Connectivity = z.infer<typeof connectivitySchema>;

export const syncOperationTypeSchema = z.enum(["create", "update", "delete"]);
export type SyncOperationType = z.infer<typeof syncOperationTypeSchema>;

export const syncEntityTypeSchema = z.enum(["document", "project", "preference"]);
export type SyncEntityType = z.infer<typeof syncEntityTypeSchema>;

export const syncQueueEntrySchema = z.object({
  id: z.number().int().nonnegative().optional(),
  operationId: z.string().min(1).max(128),
  entityType: syncEntityTypeSchema,
  entityId: entityIdSchema,
  operation: syncOperationTypeSchema,
  ownerScope: ownerScopeSchema,
  baseVersion: z.number().int().min(0),
  status: syncStatusSchema,
  createdAt: isoDateTimeSchema,
  attemptCount: z.number().int().min(0).default(0),
  lastErrorCode: z.string().max(80).optional(),
});
export type SyncQueueEntry = z.infer<typeof syncQueueEntrySchema>;

/**
 * Truthful product capability flags for Stage 01. The UI must not claim these
 * features are available until their stages and gates complete.
 */
export const featureAvailabilitySchema = z.object({
  cloudSync: z.literal("not-available"),
  collaboration: z.literal("not-available"),
  e2ee: z.literal("not-available"),
  externalStorage: z.literal("not-available"),
  aiWorkspace: z.literal("not-available"),
  accountService: z.enum(["local-dev-only", "unavailable"]),
  googleSignIn: z.literal("not-configured"),
  emailDelivery: z.literal("not-configured"),
});
export type FeatureAvailability = z.infer<typeof featureAvailabilitySchema>;

export const STAGE_01_AVAILABILITY: FeatureAvailability = {
  cloudSync: "not-available",
  collaboration: "not-available",
  e2ee: "not-available",
  externalStorage: "not-available",
  aiWorkspace: "not-available",
  accountService: "local-dev-only",
  googleSignIn: "not-configured",
  emailDelivery: "not-configured",
};
