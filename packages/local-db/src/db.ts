import Dexie, { type Table, type Transaction } from "dexie";
import type {
  Preferences,
  SyncQueueEntry,
  WorkspaceDocument,
  WorkspaceProject,
} from "@tbd/contracts";

export const LOCAL_DB_NAME = "tbd-local";
/** Current Dexie schema version. Bump together with a new version() block. */
export const LOCAL_DB_SCHEMA_VERSION = 2;

export interface PreferenceRecord {
  key: "app";
  value: Preferences;
}

export interface MetaRecord {
  key: string;
  value: string;
}

export interface MigrationJournalEntry {
  id?: number;
  name: string;
  appliedAt: string;
  detail?: Record<string, unknown>;
}

export class LocalStorageUnavailableError extends Error {
  constructor(message = "Browser local database (IndexedDB) is not available") {
    super(message);
    this.name = "LocalStorageUnavailableError";
  }
}

/**
 * Local-first database. Stage 01 stores workspace data on this device only.
 * No E2EE is implemented yet: local records are not encrypted and are never
 * uploaded to a server.
 */
export class LocalWorkspaceDatabase extends Dexie {
  projects!: Table<WorkspaceProject, string>;
  documents!: Table<WorkspaceDocument, string>;
  preferences!: Table<PreferenceRecord, string>;
  meta!: Table<MetaRecord, string>;
  syncQueue!: Table<SyncQueueEntry, number>;
  migrationJournal!: Table<MigrationJournalEntry, number>;

  constructor(name: string = LOCAL_DB_NAME) {
    super(name);

    // v1: initial local workspace schema.
    this.version(1).stores({
      projects: "id, updatedAt",
      documents: "id, projectId, updatedAt",
      preferences: "key",
      meta: "key",
    });

    // v2: scope-aware records, sync queue contract table, migration journal.
    // Upgrade keeps existing rows and adds the guest scope instead of dropping data.
    this.version(2)
      .stores({
        projects: "id, updatedAt, ownerScope",
        documents: "id, projectId, updatedAt, ownerScope",
        preferences: "key",
        meta: "key",
        syncQueue: "++id, entityId, status, createdAt",
        migrationJournal: "++id, name, appliedAt",
      })
      .upgrade(async (tx: Transaction) => {
        await tx
          .table<Record<string, unknown>, string>("projects")
          .toCollection()
          .modify((project) => {
            if (typeof project.ownerScope !== "string") project.ownerScope = "guest";
          });
        await tx
          .table<Record<string, unknown>, string>("documents")
          .toCollection()
          .modify((document) => {
            if (typeof document.ownerScope !== "string") document.ownerScope = "guest";
          });
        await tx.table("migrationJournal").add({
          name: "v1-to-v2-owner-scope",
          appliedAt: new Date().toISOString(),
        });
      });
  }
}

export function isIndexedDbAvailable(): boolean {
  return typeof globalThis.indexedDB !== "undefined";
}

export function createLocalWorkspaceDatabase(name: string = LOCAL_DB_NAME): LocalWorkspaceDatabase {
  if (!isIndexedDbAvailable()) {
    throw new LocalStorageUnavailableError();
  }
  return new LocalWorkspaceDatabase(name);
}
