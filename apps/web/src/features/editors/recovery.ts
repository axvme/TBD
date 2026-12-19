import type { OwnerScope, WorkspaceDocument } from "@tbd/contracts";

export const RECOVERY_STORAGE_PREFIX = "tbd:recovery:v1:";

export interface RecoverySnapshot {
  scope: OwnerScope;
  documentId: string;
  title: string;
  content: string;
  language: string;
  baseVersion: number;
  savedAt: string;
}

export interface RecoveryStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function defaultStorage(): RecoveryStorage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function recoveryStorageKey(scope: OwnerScope, documentId: string): string {
  return `${RECOVERY_STORAGE_PREFIX}${scope}:${documentId}`;
}

/**
 * Stores a synchronous local recovery snapshot before an unload/close. Returns
 * false when storage is unavailable or full; autosave to IndexedDB still runs.
 */
export function saveRecoverySnapshot(
  snapshot: RecoverySnapshot,
  storage: RecoveryStorage | null = defaultStorage(),
): boolean {
  if (!storage) return false;
  if (!snapshot.documentId || !snapshot.scope) return false;
  try {
    storage.setItem(recoveryStorageKey(snapshot.scope, snapshot.documentId), JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function readRecoverySnapshot(
  scope: OwnerScope,
  documentId: string,
  storage: RecoveryStorage | null = defaultStorage(),
): RecoverySnapshot | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(recoveryStorageKey(scope, documentId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RecoverySnapshot> | null;
    if (
      !parsed ||
      parsed.scope !== scope ||
      parsed.documentId !== documentId ||
      typeof parsed.title !== "string" ||
      typeof parsed.content !== "string" ||
      typeof parsed.language !== "string" ||
      typeof parsed.baseVersion !== "number" ||
      typeof parsed.savedAt !== "string"
    ) {
      return null;
    }
    return parsed as RecoverySnapshot;
  } catch {
    return null;
  }
}

export function clearRecoverySnapshot(
  scope: OwnerScope,
  documentId: string,
  storage: RecoveryStorage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(recoveryStorageKey(scope, documentId));
  } catch {
    // Removing a recovery key is best-effort and never blocks saving.
  }
}

export function recoveryDiffersFromDocument(
  snapshot: RecoverySnapshot,
  document: Pick<WorkspaceDocument, "title" | "content" | "language">,
): boolean {
  return (
    snapshot.content !== document.content ||
    snapshot.title !== document.title ||
    snapshot.language !== document.language
  );
}
