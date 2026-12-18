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

  async listDocuments(ownerScope: OwnerScope): Promise<WorkspaceDocument[]> {
    try {
      const scope = parseOrThrow(ownerScopeSchema, ownerScope);
      const rows = await this.db.documents.where("ownerScope").equals(scope).toArray();
      return rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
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
      return document;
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
      return await this.db.transaction("rw", this.db.documents, async () => {
        const existing = await this.db.documents.get(id);
        if (!existing || existing.ownerScope !== scope) {
          throw new AppError("NOT_FOUND", "Document not found in this scope");
        }
        if (existing.version !== parsed.baseVersion) {
          throw new AppError(
            "CONFLICT",
            "Document changed since it was loaded. Reload before saving.",
            { retryable: false },
          );
        }
        const next = parseOrThrow(documentSchema, {
          ...existing,
          ...(parsed.title !== undefined ? { title: parsed.title } : {}),
          ...(parsed.content !== undefined ? { content: parsed.content } : {}),
          ...(parsed.projectId !== undefined ? { projectId: parsed.projectId } : {}),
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
}
