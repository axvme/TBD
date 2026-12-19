import {
  AppError,
  createDocumentInputSchema,
  createProjectInputSchema,
  documentSchema,
  ownerScopeSchema,
  preferencesSchema,
  projectSchema,
  updateDocumentInputSchema,
  type CreateDocumentInput,
  type CreateProjectInput,
  type OwnerScope,
  type Preferences,
  type UpdateDocumentInput,
  type WorkspaceDocument,
  type WorkspaceProject,
} from "@tbd/contracts";
import type { LocalWorkspaceDatabase } from "./db.js";
import { parseOrThrow, toLocalDbError } from "./errors.js";

export interface RepositoryClock {
  now(): Date;
  id(): string;
}

const defaultClock: RepositoryClock = {
  now: () => new Date(),
  id: () => globalThis.crypto.randomUUID(),
};

const COPY_SUFFIX = " (salinan)";

function normalizeDocumentRow(row: unknown): WorkspaceDocument {
  return parseOrThrow(documentSchema, row);
}

function uniqueTitle(title: string, existing: Set<string>): string {
  const normalized = title.trim().toLowerCase();
  if (!existing.has(normalized)) return title.trim();
  let candidate = `${title.trim()}${COPY_SUFFIX}`;
  let counter = 2;
  while (existing.has(candidate.toLowerCase())) {
    candidate = `${title.trim()}${COPY_SUFFIX} ${counter}`;
    counter += 1;
  }
  return candidate;
}

export class LocalWorkspaceRepository {
  private readonly db: LocalWorkspaceDatabase;
  private readonly clock: RepositoryClock;

  constructor(db: LocalWorkspaceDatabase, clock: Partial<RepositoryClock> = {}) {
    this.db = db;
    this.clock = {
      now: clock.now ?? defaultClock.now,
      id: clock.id ?? defaultClock.id,
    };
  }

  get database(): LocalWorkspaceDatabase {
    return this.db;
  }

  async close(): Promise<void> {
    this.db.close();
  }

  async getPreferences(): Promise<Preferences> {
    try {
      const record = await this.db.preferences.get("app");
      if (!record) return preferencesSchema.parse({});
      const parsed = preferencesSchema.safeParse(record.value);
      return parsed.success ? parsed.data : preferencesSchema.parse({});
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  async savePreferences(patch: Partial<Preferences>): Promise<Preferences> {
    try {
      const current = await this.getPreferences();
      const next = parseOrThrow(preferencesSchema, { ...current, ...patch });
      await this.db.preferences.put({ key: "app", value: next });
      return next;
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  async listProjects(ownerScope: OwnerScope): Promise<WorkspaceProject[]> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      const rows = await this.db.projects.where("ownerScope").equals(scope).toArray();
      return rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  async createProject(ownerScope: OwnerScope, input: CreateProjectInput): Promise<WorkspaceProject> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      const parsed = parseOrThrow(createProjectInputSchema, input);
      const timestamp = this.clock.now().toISOString();
      const project = parseOrThrow(projectSchema, {
        id: this.clock.id(),
        name: parsed.name,
        description: parsed.description,
        ownerScope: scope,
        version: 1,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
      await this.db.projects.add(project);
      return project;
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  /**
   * Lists non-deleted documents in a scope sorted by last update. Pass
   * `{ includeDeleted: true }` to include items in the local trash.
   */
  async listDocuments(
    ownerScope: OwnerScope,
    options: { includeDeleted?: boolean } = {},
  ): Promise<WorkspaceDocument[]> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      const rows = await this.db.documents.where("ownerScope").equals(scope).toArray();
      const normalized = rows.map(normalizeDocumentRow);
      const filtered = options.includeDeleted
        ? normalized
        : normalized.filter((document) => document.deletedAt === null);
      return filtered.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  async listTrashedDocuments(ownerScope: OwnerScope): Promise<WorkspaceDocument[]> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      const rows = await this.db.documents.where("ownerScope").equals(scope).toArray();
      return rows
        .map(normalizeDocumentRow)
        .filter((document) => document.deletedAt !== null)
        .sort((a, b) => (b.deletedAt ?? "").localeCompare(a.deletedAt ?? ""));
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  async listFavoriteDocuments(ownerScope: OwnerScope): Promise<WorkspaceDocument[]> {
    try {
      const documents = await this.listDocuments(ownerScope);
      return documents.filter((document) => document.favorite);
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  async listRecentDocuments(ownerScope: OwnerScope, limit = 20): Promise<WorkspaceDocument[]> {
    try {
      const documents = await this.listDocuments(ownerScope);
      return [...documents]
        .sort((a, b) =>
          (b.lastOpenedAt ?? b.updatedAt).localeCompare(a.lastOpenedAt ?? a.updatedAt),
        )
        .slice(0, Math.max(0, limit));
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  async getDocument(ownerScope: OwnerScope, id: string): Promise<WorkspaceDocument | null> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      const document = await this.db.documents.get(id);
      // Cross-scope access is treated as not found; never reveal another scope's record.
      if (!document || document.ownerScope !== scope) return null;
      return normalizeDocumentRow(document);
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  async createDocument(
    ownerScope: OwnerScope,
    input: CreateDocumentInput,
  ): Promise<WorkspaceDocument> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      const parsed = parseOrThrow(createDocumentInputSchema, input);
      if (parsed.projectId) {
        const project = await this.db.projects.get(parsed.projectId);
        if (!project || project.ownerScope !== scope) {
          throw new AppError("NOT_FOUND", "Project not found in this scope");
        }
      }
      const timestamp = this.clock.now().toISOString();
      const document = parseOrThrow(documentSchema, {
        id: this.clock.id(),
        projectId: parsed.projectId,
        title: parsed.title,
        format: parsed.format,
        content: parsed.content,
        language: parsed.language,
        favorite: parsed.favorite,
        lastOpenedAt: null,
        deletedAt: null,
        originalFilename: parsed.originalFilename,
        unsupportedFormat: parsed.unsupportedFormat,
        ownerScope: scope,
        version: 1,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
      await this.db.documents.add(document);
      return document;
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  /**
   * Optimistic local update. A stale baseVersion is rejected with CONFLICT;
   * existing content is never overwritten silently.
   */
  async updateDocument(
    ownerScope: OwnerScope,
    id: string,
    input: UpdateDocumentInput,
  ): Promise<WorkspaceDocument> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      const parsed = parseOrThrow(updateDocumentInputSchema, input);
      return await this.db.transaction("rw", [this.db.documents, this.db.projects], async () => {
        const raw = await this.db.documents.get(id);
        if (!raw || raw.ownerScope !== scope) {
          throw new AppError("NOT_FOUND", "Document not found in this scope");
        }
        const existing = normalizeDocumentRow(raw);
        if (existing.version !== parsed.baseVersion) {
          throw new AppError(
            "CONFLICT",
            "Document changed since it was loaded. Reload before saving.",
            { retryable: false },
          );
        }
        if (parsed.projectId) {
          const project = await this.db.projects.get(parsed.projectId);
          if (!project || project.ownerScope !== scope) {
            throw new AppError("NOT_FOUND", "Project not found in this scope");
          }
        }
        const next = parseOrThrow(documentSchema, {
          ...existing,
          ...(parsed.title !== undefined ? { title: parsed.title } : {}),
          ...(parsed.content !== undefined ? { content: parsed.content } : {}),
          ...(parsed.language !== undefined ? { language: parsed.language } : {}),
          ...(parsed.favorite !== undefined ? { favorite: parsed.favorite } : {}),
          ...(parsed.projectId !== undefined ? { projectId: parsed.projectId } : {}),
          ...(parsed.originalFilename !== undefined
            ? { originalFilename: parsed.originalFilename }
            : {}),
          ...(parsed.unsupportedFormat !== undefined
            ? { unsupportedFormat: parsed.unsupportedFormat }
            : {}),
          version: existing.version + 1,
          updatedAt: this.clock.now().toISOString(),
        });
        await this.db.documents.put(next);
        return next;
      });
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  /**
   * Records that a document was opened (for Recent) without changing content
   * or incrementing the optimistic version used by the editor.
   */
  async markDocumentOpened(ownerScope: OwnerScope, id: string): Promise<WorkspaceDocument> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      return await this.db.transaction("rw", this.db.documents, async () => {
        const raw = await this.db.documents.get(id);
        if (!raw || raw.ownerScope !== scope) {
          throw new AppError("NOT_FOUND", "Document not found in this scope");
        }
        const existing = normalizeDocumentRow(raw);
        const next = parseOrThrow(documentSchema, {
          ...existing,
          lastOpenedAt: this.clock.now().toISOString(),
        });
        await this.db.documents.put(next);
        return next;
      });
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  async duplicateDocument(ownerScope: OwnerScope, id: string): Promise<WorkspaceDocument> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      const source = await this.getDocument(scope, id);
      if (!source) throw new AppError("NOT_FOUND", "Document not found in this scope");
      const docs = await this.db.documents.where("ownerScope").equals(scope).toArray();
      const titles = new Set(
        docs.map((document) => normalizeDocumentRow(document).title.trim().toLowerCase()),
      );
      const timestamp = this.clock.now().toISOString();
      const copy = parseOrThrow(documentSchema, {
        ...source,
        id: this.clock.id(),
        title: uniqueTitle(source.title, titles),
        favorite: false,
        lastOpenedAt: null,
        deletedAt: null,
        version: 1,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
      await this.db.documents.add(copy);
      return copy;
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  async moveDocument(
    ownerScope: OwnerScope,
    id: string,
    projectId: string | null,
    baseVersion: number,
  ): Promise<WorkspaceDocument> {
    return this.updateDocument(ownerScope, id, { projectId, baseVersion });
  }

  async softDeleteDocument(
    ownerScope: OwnerScope,
    id: string,
    baseVersion: number,
  ): Promise<WorkspaceDocument> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      return await this.db.transaction("rw", this.db.documents, async () => {
        const raw = await this.db.documents.get(id);
        if (!raw || raw.ownerScope !== scope) {
          throw new AppError("NOT_FOUND", "Document not found in this scope");
        }
        const existing = normalizeDocumentRow(raw);
        if (existing.version !== baseVersion) {
          throw new AppError(
            "CONFLICT",
            "Document changed since it was loaded. Reload before deleting.",
          );
        }
        const timestamp = this.clock.now().toISOString();
        const next = parseOrThrow(documentSchema, {
          ...existing,
          deletedAt: timestamp,
          updatedAt: timestamp,
          version: existing.version + 1,
        });
        await this.db.documents.put(next);
        return next;
      });
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  async restoreDocument(
    ownerScope: OwnerScope,
    id: string,
    baseVersion: number,
  ): Promise<WorkspaceDocument> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      return await this.db.transaction("rw", this.db.documents, async () => {
        const raw = await this.db.documents.get(id);
        if (!raw || raw.ownerScope !== scope) {
          throw new AppError("NOT_FOUND", "Document not found in this scope");
        }
        const existing = normalizeDocumentRow(raw);
        if (existing.version !== baseVersion) {
          throw new AppError(
            "CONFLICT",
            "Document changed since it was loaded. Reload before restoring.",
          );
        }
        const timestamp = this.clock.now().toISOString();
        const next = parseOrThrow(documentSchema, {
          ...existing,
          deletedAt: null,
          updatedAt: timestamp,
          version: existing.version + 1,
        });
        await this.db.documents.put(next);
        return next;
      });
    } catch (error) {
      throw toLocalDbError(error);
    }
  }

  /** Permanently removes a trashed document. UI requires explicit confirmation. */
  async permanentlyDeleteDocument(ownerScope: OwnerScope, id: string): Promise<void> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      await this.db.transaction("rw", this.db.documents, async () => {
        const raw = await this.db.documents.get(id);
        if (!raw || raw.ownerScope !== scope) {
          throw new AppError("NOT_FOUND", "Document not found in this scope");
        }
        const existing = normalizeDocumentRow(raw);
        if (existing.deletedAt === null) {
          throw new AppError(
            "VALIDATION_ERROR",
            "Only documents in the trash can be deleted permanently.",
          );
        }
        await this.db.documents.delete(id);
      });
    } catch (error) {
      throw toLocalDbError(error);
    }
  }
}
