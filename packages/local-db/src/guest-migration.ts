import {
  AppError,
  ownerScopeSchema,
  type OwnerScope,
  type WorkspaceDocument,
  type WorkspaceProject,
} from "@tbd/contracts";
import type { LocalWorkspaceDatabase } from "./db.js";

export type MigrationEntityType = "project" | "document";
export type MigrationConflictReason = "same-id" | "duplicate-name" | "duplicate-title";
export type ConflictResolution = "keep-both" | "skip" | "overwrite-target";

export interface MigrationConflict {
  key: string;
  entityType: MigrationEntityType;
  sourceId: string;
  sourceLabel: string;
  targetId: string;
  targetLabel: string;
  reason: MigrationConflictReason;
}

export interface GuestMigrationPlan {
  targetScope: OwnerScope;
  guest: {
    projectCount: number;
    documentCount: number;
    totalBytes: number;
  };
  conflicts: MigrationConflict[];
  status: "ready" | "conflicts" | "capacity-exceeded";
  capacityLimitBytes?: number;
}

export interface GuestMigrationOptions {
  targetUserId: string;
  /** Explicit user confirmation is required before any record is written. */
  confirmed?: boolean;
  /** Required for every detected conflict. Default is not to guess a resolution. */
  resolutions?: Record<string, ConflictResolution>;
  capacityLimitBytes?: number;
  /** Test seams only; production uses crypto.randomUUID and current time. */
  idFactory?: () => string;
  now?: () => Date;
}

export interface GuestMigrationResult {
  status: "confirmation-required" | "conflicts" | "capacity-exceeded" | "migrated";
  plan: GuestMigrationPlan;
  migrated: {
    projectIds: string[];
    documentIds: string[];
  };
  skipped: string[];
  verification?: {
    targetProjectCount: number;
    targetDocumentCount: number;
  };
  guestSourceRetained: boolean;
}

function normalizeLabel(label: string): string {
  return label.trim().toLowerCase().replace(/\s+/g, " ");
}

function byteLength(value: unknown): number {
  return new TextEncoder().encode(JSON.stringify(value)).length;
}

function detectConflicts(
  guestProjects: WorkspaceProject[],
  guestDocuments: WorkspaceDocument[],
  targetProjects: WorkspaceProject[],
  targetDocuments: WorkspaceDocument[],
): MigrationConflict[] {
  const conflicts: MigrationConflict[] = [];
  const targetProjectsById = new Map(targetProjects.map((project) => [project.id, project]));
  const targetProjectsByName = new Map(
    targetProjects.map((project) => [normalizeLabel(project.name), project]),
  );
  const targetDocumentsById = new Map(targetDocuments.map((document) => [document.id, document]));
  const targetDocumentsByTitle = new Map(
    targetDocuments.map((document) => [normalizeLabel(document.title), document]),
  );

  for (const source of guestProjects) {
    const sameId = targetProjectsById.get(source.id);
    if (sameId) {
      conflicts.push({
        key: `project:${source.id}`,
        entityType: "project",
        sourceId: source.id,
        sourceLabel: source.name,
        targetId: sameId.id,
        targetLabel: sameId.name,
        reason: "same-id",
      });
      continue;
    }
    const sameName = targetProjectsByName.get(normalizeLabel(source.name));
    if (sameName) {
      conflicts.push({
        key: `project:${source.id}`,
        entityType: "project",
        sourceId: source.id,
        sourceLabel: source.name,
        targetId: sameName.id,
        targetLabel: sameName.name,
        reason: "duplicate-name",
      });
    }
  }

  for (const source of guestDocuments) {
    const sameId = targetDocumentsById.get(source.id);
    if (sameId) {
      conflicts.push({
        key: `document:${source.id}`,
        entityType: "document",
        sourceId: source.id,
        sourceLabel: source.title,
        targetId: sameId.id,
        targetLabel: sameId.title,
        reason: "same-id",
      });
      continue;
    }
    const sameTitle = targetDocumentsByTitle.get(normalizeLabel(source.title));
    if (sameTitle) {
      conflicts.push({
        key: `document:${source.id}`,
        entityType: "document",
        sourceId: source.id,
        sourceLabel: source.title,
        targetId: sameTitle.id,
        targetLabel: sameTitle.title,
        reason: "duplicate-title",
      });
    }
  }

  return conflicts;
}

function uniqueLabel(base: string, existingNormalized: Set<string>): string {
  if (!existingNormalized.has(normalizeLabel(base))) return base;
  let candidate = `${base} (salinan)`;
  let counter = 2;
  while (existingNormalized.has(normalizeLabel(candidate))) {
    candidate = `${base} (salinan ${counter})`;
    counter += 1;
  }
  return candidate;
}

function resolveTargetScope(targetUserId: string): OwnerScope {
  const parsed = ownerScopeSchema.safeParse(`account:${targetUserId}`);
  if (!parsed.success || parsed.data === "guest") {
    throw new AppError("VALIDATION_ERROR", "Invalid target account ID for migration");
  }
  return parsed.data;
}

function hasUnresolvedConflicts(
  conflicts: MigrationConflict[],
  resolutions: Record<string, ConflictResolution> | undefined,
): boolean {
  if (conflicts.length === 0) return false;
  if (!resolutions) return true;
  const allowed: ConflictResolution[] = ["keep-both", "skip", "overwrite-target"];
  return conflicts.some((conflict) => {
    const resolution = resolutions[conflict.key];
    return resolution === undefined || !allowed.includes(resolution);
  });
}

/**
 * Builds a read-only migration plan for guest data. No records are written.
 */
export async function planGuestMigration(
  db: LocalWorkspaceDatabase,
  options: Pick<GuestMigrationOptions, "targetUserId" | "capacityLimitBytes">,
): Promise<GuestMigrationPlan> {
  const targetScope = resolveTargetScope(options.targetUserId);
  const [guestProjects, guestDocuments, targetProjects, targetDocuments] = await Promise.all([
    db.projects.where("ownerScope").equals("guest").toArray(),
    db.documents.where("ownerScope").equals("guest").toArray(),
    db.projects.where("ownerScope").equals(targetScope).toArray(),
    db.documents.where("ownerScope").equals(targetScope).toArray(),
  ]);
  const conflicts = detectConflicts(guestProjects, guestDocuments, targetProjects, targetDocuments);
  const totalBytes =
    byteLength(guestProjects) +
    byteLength(guestDocuments) +
    guestDocuments.reduce(
      (sum, document) => sum + new TextEncoder().encode(document.content).length,
      0,
    );
  const capacityExceeded =
    options.capacityLimitBytes !== undefined && totalBytes > options.capacityLimitBytes;
  const status = capacityExceeded ? "capacity-exceeded" : conflicts.length > 0 ? "conflicts" : "ready";
  return {
    targetScope,
    guest: {
      projectCount: guestProjects.length,
      documentCount: guestDocuments.length,
      totalBytes,
    },
    conflicts,
    status,
    ...(options.capacityLimitBytes !== undefined
      ? { capacityLimitBytes: options.capacityLimitBytes }
      : {}),
  };
}

/**
 * Migrates guest/local records into an account scope as a copy.
 *
 * Safety rules:
 * - Never overwrites target records without explicit per-conflict resolution and confirmation.
 * - Keeps the original guest records after success (no destructive cleanup).
 * - Runs in one IndexedDB transaction; a failure rolls back and leaves data intact.
 */
export async function migrateGuestData(
  db: LocalWorkspaceDatabase,
  options: GuestMigrationOptions,
): Promise<GuestMigrationResult> {
  const targetScope = resolveTargetScope(options.targetUserId);
  const now = options.now ?? (() => new Date());
  const makeId = options.idFactory ?? (() => globalThis.crypto.randomUUID());
  const plan = await planGuestMigration(db, options);
  const empty = { projectIds: [], documentIds: [] };

  if (plan.status === "capacity-exceeded") {
    return { status: "capacity-exceeded", plan, migrated: empty, skipped: [], guestSourceRetained: true };
  }
  if (hasUnresolvedConflicts(plan.conflicts, options.resolutions)) {
    return { status: "conflicts", plan, migrated: empty, skipped: [], guestSourceRetained: true };
  }
  if (options.confirmed !== true) {
    return {
      status: "confirmation-required",
      plan,
      migrated: empty,
      skipped: [],
      guestSourceRetained: true,
    };
  }

  try {
    return await db.transaction(
      "rw",
      db.projects,
      db.documents,
      db.migrationJournal,
      async (): Promise<GuestMigrationResult> => {
        const [guestProjects, sourceDocuments, targetProjects, targetDocuments] = await Promise.all([
          db.projects.where("ownerScope").equals("guest").toArray(),
          db.documents.where("ownerScope").equals("guest").toArray(),
          db.projects.where("ownerScope").equals(targetScope).toArray(),
          db.documents.where("ownerScope").equals(targetScope).toArray(),
        ]);
        const currentConflicts = detectConflicts(
          guestProjects,
          sourceDocuments,
          targetProjects,
          targetDocuments,
        );
        if (hasUnresolvedConflicts(currentConflicts, options.resolutions)) {
          throw new AppError(
            "MIGRATION_CONFLICT",
            "Conflict state changed. Review the migration plan again before confirming.",
            { retryable: true },
          );
        }
        const planKeys = plan.conflicts.map((conflict) => conflict.key).sort().join("|");
        const currentKeys = currentConflicts.map((conflict) => conflict.key).sort().join("|");
        if (planKeys !== currentKeys) {
          throw new AppError(
            "MIGRATION_CONFLICT",
            "Migration plan is stale. Review the updated plan before confirming.",
            { retryable: true },
          );
        }

        const timestamp = now().toISOString();
        const resolutions = options.resolutions ?? {};
        const conflictByKey = new Map(currentConflicts.map((conflict) => [conflict.key, conflict]));
        const usedIds = new Set<string>([
          ...targetProjects.map((project) => project.id),
          ...targetDocuments.map((document) => document.id),
          ...guestProjects.map((project) => project.id),
          ...sourceDocuments.map((document) => document.id),
        ]);
        const allocateId = (): string => {
          const generated = makeId();
          if (!generated || usedIds.has(generated)) {
            throw new Error("Generated duplicate ID during migration");
          }
          usedIds.add(generated);
          return generated;
        };

        const targetProjectIds = new Set(targetProjects.map((project) => project.id));
        const targetDocumentIds = new Set(targetDocuments.map((document) => document.id));
        const projectNames = new Set(targetProjects.map((project) => normalizeLabel(project.name)));
        const documentTitles = new Set(
          targetDocuments.map((document) => normalizeLabel(document.title)),
        );
        const projectIdMap = new Map<string, string | null>();
        const migratedProjectIds: string[] = [];
        const migratedDocumentIds: string[] = [];
        const skipped: string[] = [];

        for (const source of guestProjects) {
          const key = `project:${source.id}`;
          const conflict = conflictByKey.get(key);
          const resolution = conflict ? resolutions[key] : undefined;
          if (resolution === "skip") {
            projectIdMap.set(source.id, null);
            skipped.push(key);
            continue;
          }
          if (resolution === "overwrite-target" && conflict) {
            const target = targetProjects.find((project) => project.id === conflict.targetId);
            if (!target) throw new Error("Target project missing during migration");
            const updated: WorkspaceProject = {
              ...target,
              name: source.name,
              description: source.description,
              ownerScope: targetScope,
              version: target.version + 1,
              updatedAt: timestamp,
            };
            await db.projects.put(updated);
            projectIdMap.set(source.id, updated.id);
            migratedProjectIds.push(updated.id);
            continue;
          }
          // Copies always get a fresh ID so the original guest row is preserved.
          const copyId = allocateId();
          const name = conflict ? uniqueLabel(source.name, projectNames) : source.name;
          const copy: WorkspaceProject = {
            ...source,
            id: copyId,
            name,
            ownerScope: targetScope,
            updatedAt: timestamp,
          };
          await db.projects.put(copy);
          projectNames.add(normalizeLabel(name));
          targetProjectIds.add(copyId);
          projectIdMap.set(source.id, copyId);
          migratedProjectIds.push(copyId);
        }

        for (const source of sourceDocuments) {
          const key = `document:${source.id}`;
          const conflict = conflictByKey.get(key);
          const resolution = conflict ? resolutions[key] : undefined;
          if (resolution === "skip") {
            skipped.push(key);
            continue;
          }
          const projectId = source.projectId ? projectIdMap.get(source.projectId) ?? null : null;
          if (resolution === "overwrite-target" && conflict) {
            const target = targetDocuments.find((document) => document.id === conflict.targetId);
            if (!target) throw new Error("Target document missing during migration");
            const updated: WorkspaceDocument = {
              ...target,
              projectId,
              title: source.title,
              format: source.format,
              content: source.content,
              language: source.language ?? "plaintext",
              favorite: source.favorite ?? false,
              originalFilename: source.originalFilename ?? null,
              unsupportedFormat: source.unsupportedFormat ?? false,
              ownerScope: targetScope,
              version: target.version + 1,
              updatedAt: timestamp,
            };
            await db.documents.put(updated);
            migratedDocumentIds.push(updated.id);
            continue;
          }
          // Copies always get a fresh ID so the original guest row is preserved.
          const copyId = allocateId();
          const title = conflict ? uniqueLabel(source.title, documentTitles) : source.title;
          const copy: WorkspaceDocument = {
            ...source,
            id: copyId,
            projectId,
            title,
            language: source.language ?? "plaintext",
            favorite: source.favorite ?? false,
            lastOpenedAt: source.lastOpenedAt ?? null,
            deletedAt: null,
            originalFilename: source.originalFilename ?? null,
            unsupportedFormat: source.unsupportedFormat ?? false,
            ownerScope: targetScope,
            updatedAt: timestamp,
          };
          await db.documents.put(copy);
          documentTitles.add(normalizeLabel(title));
          targetDocumentIds.add(copyId);
          migratedDocumentIds.push(copyId);
        }

        // Verify every planned copy exists in the target scope before commit.
        const finalProjects = await db.projects.where("ownerScope").equals(targetScope).toArray();
        const finalDocuments = await db.documents.where("ownerScope").equals(targetScope).toArray();
        const finalProjectIds = new Set(finalProjects.map((project) => project.id));
        const finalDocumentIds = new Set(finalDocuments.map((document) => document.id));
        const verified =
          migratedProjectIds.every((id) => finalProjectIds.has(id)) &&
          migratedDocumentIds.every((id) => finalDocumentIds.has(id)) &&
          finalProjects.length === targetProjectIds.size &&
          finalDocuments.length === targetDocumentIds.size;
        if (!verified) throw new Error("Migration verification failed");

        await db.migrationJournal.add({
          name: "guest-to-account",
          appliedAt: timestamp,
          detail: {
            targetScope,
            projectCount: migratedProjectIds.length,
            documentCount: migratedDocumentIds.length,
            skippedCount: skipped.length,
          },
        });

        return {
          status: "migrated",
          plan,
          migrated: { projectIds: migratedProjectIds, documentIds: migratedDocumentIds },
          skipped,
          verification: {
            targetProjectCount: finalProjects.length,
            targetDocumentCount: finalDocuments.length,
          },
          guestSourceRetained: true,
        };
      },
    );
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("MIGRATION_FAILED", "Guest data migration failed. Local data was kept.", {
      retryable: true,
    });
  }
}
