import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AppError,
  DEFAULT_PREFERENCES,
  type CreateDocumentInput,
  type DocumentFormat,
  type OwnerScope,
  type Preferences,
  type WorkspaceDocument,
} from "@tbd/contracts";
import { queryKeys } from "../../lib/query-keys";
import { useShellStore } from "../../stores/shell-store";
import { useAppServices } from "../../services/context";
import {
  clearRecoverySnapshot,
  readRecoverySnapshot,
  recoveryDiffersFromDocument,
  saveRecoverySnapshot,
  type RecoverySnapshot,
} from "./recovery.js";
import { sanitizeRichTextHtml } from "./rich-text.js";
import { isNotepadFormat } from "./import-export.js";

export type EditorWorkspaceKind = "notepad" | "code";
export type SaveState = "saved" | "dirty" | "saving" | "error";

export const AUTOSAVE_DELAY_MS = 700;

export interface DraftState {
  id: string;
  title: string;
  content: string;
  format: DocumentFormat;
  language: string;
  favorite: boolean;
  projectId: string | null;
  unsupportedFormat: boolean;
  originalFilename: string | null;
  baseVersion: number;
  version: number;
  updatedAt: string;
  dirty: boolean;
  saveState: SaveState;
  saveError: string | null;
}

export interface EditorNotice {
  type: "info" | "error";
  message: string;
}

function documentMatchesWorkspace(
  document: Pick<WorkspaceDocument, "format">,
  workspace: EditorWorkspaceKind,
): boolean {
  return workspace === "notepad" ? isNotepadFormat(document.format) : document.format === "code";
}

function draftFromDocument(
  document: WorkspaceDocument,
  overrides: Partial<DraftState> = {},
): DraftState {
  return {
    id: document.id,
    title: document.title,
    content: document.content,
    format: document.format,
    language: document.language,
    favorite: document.favorite,
    projectId: document.projectId,
    unsupportedFormat: document.unsupportedFormat,
    originalFilename: document.originalFilename,
    baseVersion: document.version,
    version: document.version,
    updatedAt: document.updatedAt,
    dirty: false,
    saveState: "saved",
    saveError: null,
    ...overrides,
  };
}

function snapshotFromDraft(draft: DraftState, scope: OwnerScope): RecoverySnapshot {
  return {
    scope,
    documentId: draft.id,
    title: draft.title,
    content: draft.content,
    language: draft.language,
    baseVersion: draft.baseVersion,
    savedAt: new Date().toISOString(),
  };
}

function sameEditableFields(
  draft: DraftState,
  saved: Pick<WorkspaceDocument, "title" | "content" | "language" | "favorite" | "projectId">,
): boolean {
  return (
    draft.title.trim() === saved.title &&
    draft.content === saved.content &&
    draft.language === saved.language &&
    draft.favorite === saved.favorite &&
    draft.projectId === saved.projectId
  );
}

function workspaceTabPreferences(
  workspace: EditorWorkspaceKind,
  openIds: string[],
  activeId: string | null,
): Partial<Preferences> {
  return workspace === "notepad"
    ? { notepadOpenIds: openIds, notepadActiveId: activeId }
    : { codeOpenIds: openIds, codeActiveId: activeId };
}

export function useEditorSession(
  workspace: EditorWorkspaceKind,
  scope: OwnerScope,
  requestedDocumentId: string | null = null,
) {
  const { repository, logger } = useAppServices();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<DraftState | null>(null);
  const [tabs, setTabs] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [recovery, setRecovery] = useState<RecoverySnapshot | null>(null);
  const [closeConfirm, setCloseConfirm] = useState<string | null>(null);
  const [notice, setNotice] = useState<EditorNotice | null>(null);

  const draftRef = useRef<DraftState | null>(null);
  const tabsRef = useRef<string[]>([]);
  const activeIdRef = useRef<string | null>(null);
  const scopeRef = useRef(scope);
  scopeRef.current = scope;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveChainRef = useRef<Promise<boolean>>(Promise.resolve(true));
  const preferenceWriteRef = useRef<Promise<void>>(Promise.resolve());
  const initRef = useRef<{ scope: OwnerScope | null; started: boolean }>({
    scope: null,
    started: false,
  });
  const documentsQuery = useQuery({
    queryKey: queryKeys.documents(scope),
    queryFn: () => repository.listDocuments(scope),
  });
  const preferencesQuery = useQuery({
    queryKey: queryKeys.preferences,
    queryFn: () => repository.getPreferences(),
    staleTime: Number.POSITIVE_INFINITY,
  });
  const preferences = preferencesQuery.data ?? DEFAULT_PREFERENCES;

  const documents = (documentsQuery.data ?? []).filter((document) =>
    documentMatchesWorkspace(document, workspace),
  );

  const persistPreferences = (patch: Partial<Preferences>): Promise<void> => {
    preferenceWriteRef.current = preferenceWriteRef.current
      .then(async () => {
        const next = await repository.savePreferences(patch);
        queryClient.setQueryData(queryKeys.preferences, next);
      })
      .catch((error: unknown) => {
        logger.warn("preferences.save_failed", { error });
      });
    return preferenceWriteRef.current;
  };

  const clearAutosaveTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const writeSnapshot = (target: DraftState | null = draftRef.current): void => {
    if (!target?.dirty) return;
    saveRecoverySnapshot(snapshotFromDraft(target, scopeRef.current));
  };

  const setDraftSnapshot = (next: DraftState | null): void => {
    draftRef.current = next;
    setDraft(next);
  };

  const applyTabs = (nextTabs: string[], nextActive: string | null): void => {
    tabsRef.current = nextTabs;
    activeIdRef.current = nextActive;
    setTabs(nextTabs);
    setActiveId(nextActive);
    void persistPreferences(workspaceTabPreferences(workspace, nextTabs, nextActive));
  };

  const updateShellSaveStatus = (status: "saved" | "dirty" | "saving" | "error"): void => {
    useShellStore.getState().setLocalSaveStatus(status);
  };

  /** Saves the latest draft. Serialized so concurrent saves cannot race. */
  function saveLatest(): Promise<boolean> {
    const run = async (): Promise<boolean> => {
      const activeScope = scopeRef.current;
      if (!activeScope) return false;
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const current = draftRef.current;
        if (!current) return true;
        if (!current.dirty) {
          updateShellSaveStatus("saved");
          return true;
        }
        if (!current.title.trim()) {
          const errored: DraftState = {
            ...current,
            saveState: "error",
            saveError: "Judul dokumen wajib diisi sebelum menyimpan.",
          };
          setDraftSnapshot(errored);
          updateShellSaveStatus("error");
          return false;
        }
        const beforeSave: DraftState = current;
        setDraftSnapshot({ ...current, saveState: "saving", saveError: null });
        updateShellSaveStatus("saving");
        try {
          const contentToSave =
            beforeSave.format === "rich-text"
              ? sanitizeRichTextHtml(beforeSave.content)
              : beforeSave.content;
          const saved = await repository.updateDocument(activeScope, beforeSave.id, {
            title: beforeSave.title,
            content: contentToSave,
            language: beforeSave.language,
            favorite: beforeSave.favorite,
            projectId: beforeSave.projectId,
            baseVersion: beforeSave.baseVersion,
          });
          if (scopeRef.current !== activeScope) return false;
          const after = draftRef.current;
          if (!after || after.id !== saved.id) {
            clearRecoverySnapshot(activeScope, saved.id);
            return true;
          }
          const stillDirty = !sameEditableFields(after, saved);
          const nextDraft: DraftState = {
            ...after,
            baseVersion: saved.version,
            version: saved.version,
            updatedAt: saved.updatedAt,
            language: saved.language,
            favorite: saved.favorite,
            projectId: saved.projectId,
            title: stillDirty && after.title !== saved.title ? after.title : saved.title,
            content: stillDirty && after.content !== contentToSave ? after.content : saved.content,
            dirty: stillDirty,
            saveState: stillDirty ? "dirty" : "saved",
            saveError: null,
          };
          setDraftSnapshot(nextDraft);
          if (!stillDirty) {
            clearRecoverySnapshot(activeScope, saved.id);
            setRecovery(null);
            updateShellSaveStatus("saved");
            logger.info("document.saved", {
              documentId: saved.id,
              format: saved.format,
              scopeType: activeScope === "guest" ? "guest" : "account",
            });
            void queryClient.invalidateQueries({ queryKey: queryKeys.documents(activeScope) });
            return true;
          }
          // New edits arrived while saving; loop and save them too.
        } catch (error) {
          if (scopeRef.current !== activeScope) return false;
          const currentAfterError = draftRef.current;
          if (currentAfterError) {
            const message =
              error instanceof AppError && error.code === "CONFLICT"
                ? "Dokumen berubah di luar editor ini. Perubahan Anda tidak ditimpa; simpan sebagai salinan atau muat ulang."
                : "Gagal menyimpan lokal. Perubahan tetap ada di editor dan draf pemulihan.";
            setDraftSnapshot({
              ...currentAfterError,
              dirty: true,
              saveState: "error",
              saveError: message,
            });
            saveRecoverySnapshot(snapshotFromDraft(currentAfterError, activeScope));
          }
          updateShellSaveStatus("error");
          logger.error("document.save_failed", { error, documentId: beforeSave.id });
          return false;
        }
      }
      return false;
    };
    const chained = saveChainRef.current.then(run, run);
    saveChainRef.current = chained.catch(() => false);
    return chained;
  }
  const saveLatestRef = useRef(saveLatest);
  saveLatestRef.current = saveLatest;

  function scheduleSave(): void {
    clearAutosaveTimer();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      void saveLatestRef.current();
    }, AUTOSAVE_DELAY_MS);
  }

  async function saveNow(): Promise<boolean> {
    clearAutosaveTimer();
    return saveLatestRef.current();
  }

  function updateDraft(
    patch: Partial<Pick<DraftState, "title" | "content" | "language" | "favorite" | "projectId">>,
    options: { immediate?: boolean } = {},
  ): void {
    const current = draftRef.current;
    if (!current) return;
    const next: DraftState = {
      ...current,
      ...patch,
      dirty: true,
      saveState: "dirty",
      saveError: null,
    };
    setDraftSnapshot(next);
    if (options.immediate) {
      clearAutosaveTimer();
      void saveLatestRef.current();
    } else {
      scheduleSave();
    }
  }

  async function loadDocument(
    id: string,
    options: { pushTab?: boolean } = {},
  ): Promise<boolean> {
    clearAutosaveTimer();
    try {
      const document = await repository.getDocument(scope, id);
      if (!document || document.deletedAt) {
        setNotice({ type: "error", message: "Dokumen tidak ditemukan di penyimpanan lokal." });
        return false;
      }
      if (!documentMatchesWorkspace(document, workspace)) {
        setNotice({
          type: "error",
          message:
            workspace === "notepad"
              ? "Dokumen ini adalah file kode. Buka di Code Editor."
              : "Dokumen ini adalah catatan Notepad. Buka di Notepad.",
        });
        return false;
      }
      const touched = await repository.markDocumentOpened(scope, id);
      const nextTabs =
        options.pushTab !== false && !tabsRef.current.includes(id)
          ? [...tabsRef.current, id]
          : tabsRef.current;
      const nextDraft = draftFromDocument(touched);
      setDraftSnapshot(nextDraft);
      applyTabs(nextTabs, id);
      const snapshot = readRecoverySnapshot(scope, id);
      setRecovery(snapshot && recoveryDiffersFromDocument(snapshot, touched) ? snapshot : null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents(scope) });
      return true;
    } catch (error) {
      logger.error("document.open_failed", { error });
      setNotice({ type: "error", message: "Gagal membuka dokumen lokal. Data tidak dihapus." });
      return false;
    }
  }
  const loadDocumentRef = useRef(loadDocument);
  loadDocumentRef.current = loadDocument;

  async function openDocument(id: string): Promise<boolean> {
    if (activeIdRef.current === id && draftRef.current?.id === id) return true;
    const saved = await saveNow();
    if (!saved) return false;
    return loadDocumentRef.current(id, { pushTab: true });
  }

  async function createDocument(input: CreateDocumentInput): Promise<WorkspaceDocument | null> {
    const saved = await saveNow();
    if (!saved) return null;
    if (!documentMatchesWorkspace({ format: input.format ?? "plain-text" }, workspace)) {
      setNotice({
        type: "error",
        message: "Format dokumen tidak sesuai dengan editor yang sedang dibuka.",
      });
      return null;
    }
    try {
      const created = await repository.createDocument(scope, input);
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents(scope) });
      await loadDocumentRef.current(created.id, { pushTab: true });
      setNotice(null);
      return created;
    } catch (error) {
      logger.error("document.create_failed", { error });
      setNotice({ type: "error", message: "Gagal membuat dokumen lokal. Data lokal tidak dihapus." });
      return null;
    }
  }

  async function forceCloseTab(id: string): Promise<void> {
    clearAutosaveTimer();
    const currentTabs = tabsRef.current;
    const nextTabs = currentTabs.filter((tabId) => tabId !== id);
    if (activeIdRef.current !== id) {
      applyTabs(nextTabs, activeIdRef.current);
      return;
    }
    const closingDraft = draftRef.current;
    if (closingDraft?.id === id && closingDraft.dirty) {
      saveRecoverySnapshot(snapshotFromDraft(closingDraft, scope));
    }
    if (nextTabs.length === 0) {
      setDraftSnapshot(null);
      setRecovery(null);
      applyTabs([], null);
      setCloseConfirm(null);
      return;
    }
    const index = currentTabs.indexOf(id);
    const nextActive = nextTabs[Math.min(Math.max(index, 0), nextTabs.length - 1)] ?? null;
    tabsRef.current = nextTabs;
    if (nextActive) {
      await loadDocumentRef.current(nextActive, { pushTab: false });
    }
    setCloseConfirm(null);
  }

  async function closeTab(id: string): Promise<void> {
    if (activeIdRef.current === id && draftRef.current?.dirty) {
      const saved = await saveNow();
      if (!saved) {
        setCloseConfirm(id);
        return;
      }
    }
    await forceCloseTab(id);
  }

  async function duplicateActive(): Promise<void> {
    const current = draftRef.current;
    if (!current) return;
    const saved = await saveNow();
    if (!saved) {
      setNotice({
        type: "error",
        message: "Perubahan belum tersimpan. Perbaiki masalah simpan sebelum menduplikasi.",
      });
      return;
    }
    try {
      const copy = await repository.duplicateDocument(scope, current.id);
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents(scope) });
      await loadDocumentRef.current(copy.id, { pushTab: true });
      setNotice({ type: "info", message: `Salinan dibuat: ${copy.title}` });
    } catch (error) {
      logger.error("document.duplicate_failed", { error });
      setNotice({ type: "error", message: "Gagal menduplikasi dokumen. Data asli tidak diubah." });
    }
  }

  async function saveAsCopy(): Promise<void> {
    const current = draftRef.current;
    if (!current) return;
    try {
      const docs = await repository.listDocuments(scope);
      const baseTitle = `${current.title.trim()} (salinan)`;
      const titles = new Set(docs.map((item) => item.title.toLowerCase()));
      let title = baseTitle;
      let counter = 2;
      while (titles.has(title.toLowerCase())) {
        title = `${baseTitle} ${counter}`;
        counter += 1;
      }
      const created = await repository.createDocument(scope, {
        title,
        format: current.format,
        content:
          current.format === "rich-text" ? sanitizeRichTextHtml(current.content) : current.content,
        language: current.language,
        projectId: current.projectId,
        favorite: false,
        originalFilename: current.originalFilename,
        unsupportedFormat: current.unsupportedFormat,
      });
      saveRecoverySnapshot(snapshotFromDraft(current, scope));
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents(scope) });
      await loadDocumentRef.current(created.id, { pushTab: true });
      setNotice({ type: "info", message: `Perubahan disimpan sebagai salinan: ${created.title}` });
    } catch (error) {
      logger.error("document.save_copy_failed", { error });
      setNotice({ type: "error", message: "Gagal menyimpan salinan. Perubahan tetap di editor." });
    }
  }

  async function softDeleteActive(): Promise<boolean> {
    const current = draftRef.current;
    if (!current) return false;
    const saved = await saveNow();
    if (!saved) {
      setNotice({
        type: "error",
        message: "Perubahan belum tersimpan. Perbaiki masalah simpan sebelum menghapus.",
      });
      return false;
    }
    const latest = draftRef.current;
    if (!latest) return false;
    try {
      await repository.softDeleteDocument(scope, latest.id, latest.baseVersion);
      clearRecoverySnapshot(scope, latest.id);
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents(scope) });
      await forceCloseTab(latest.id);
      setNotice({
        type: "info",
        message: "Dokumen dipindahkan ke Sampah lokal. Dapat dipulihkan dari halaman File.",
      });
      return true;
    } catch (error) {
      logger.error("document.delete_failed", { error });
      setNotice({ type: "error", message: "Gagal menghapus dokumen. Data tidak diubah." });
      return false;
    }
  }

  async function toggleFavorite(): Promise<void> {
    const current = draftRef.current;
    if (!current) return;
    updateDraft({ favorite: !current.favorite }, { immediate: true });
  }

  function restoreRecovery(): void {
    const snapshot = recovery;
    const current = draftRef.current;
    if (!snapshot || !current || snapshot.documentId !== current.id) return;
    const restored: DraftState = {
      ...current,
      title: snapshot.title,
      content: snapshot.content,
      language: snapshot.language,
      dirty: true,
      saveState: "dirty",
      saveError: null,
    };
    setDraftSnapshot(restored);
    setRecovery(null);
    scheduleSave();
  }

  function discardRecovery(): void {
    const current = draftRef.current;
    if (!current) {
      setRecovery(null);
      return;
    }
    clearRecoverySnapshot(scope, current.id);
    setRecovery(null);
  }

  function updatePreference(patch: Partial<Preferences>): Promise<void> {
    return persistPreferences(patch);
  }

  // Reset state when the account scope changes (login/logout).
  useEffect(() => {
    if (initRef.current.scope === scope) return;
    clearAutosaveTimer();
    initRef.current = { scope, started: false };
    setDraftSnapshot(null);
    tabsRef.current = [];
    activeIdRef.current = null;
    setTabs([]);
    setActiveId(null);
    setRecovery(null);
    setCloseConfirm(null);
    setNotice(null);
  }, [scope]);

  // Restore open tabs and the active document after reload/remount.
  useEffect(() => {
    if (initRef.current.scope !== scope) return;
    if (initRef.current.started) return;
    if (!preferencesQuery.isSuccess || !documentsQuery.isSuccess) return;
    initRef.current.started = true;
    const workspaceDocuments = (documentsQuery.data ?? []).filter((document) =>
      documentMatchesWorkspace(document, workspace),
    );
    const prefs = preferencesQuery.data;
    const storedIds =
      workspace === "notepad" ? prefs.notepadOpenIds : prefs.codeOpenIds;
    const storedActive =
      workspace === "notepad" ? prefs.notepadActiveId : prefs.codeActiveId;
    const validTabs = storedIds.filter((id) =>
      workspaceDocuments.some((document) => document.id === id),
    );
    const nextActive =
      storedActive && validTabs.includes(storedActive) ? storedActive : validTabs[0] ?? null;
    tabsRef.current = validTabs;
    activeIdRef.current = nextActive;
    setTabs(validTabs);
    setActiveId(nextActive);
    if (nextActive) {
      void loadDocumentRef.current(nextActive, { pushTab: false });
    } else if (validTabs.length !== storedIds.length || storedActive !== nextActive) {
      void persistPreferences(workspaceTabPreferences(workspace, validTabs, nextActive));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, workspace, preferencesQuery.isSuccess, preferencesQuery.data, documentsQuery.isSuccess, documentsQuery.data]);

  // Load a document requested by URL (from Files/Recent/Favorites).
  useEffect(() => {
    if (!preferencesQuery.isSuccess || !documentsQuery.isSuccess) return;
    if (!initRef.current.started) return;
    if (requestedDocumentId && requestedDocumentId !== activeIdRef.current) {
      void openDocument(requestedDocumentId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedDocumentId, preferencesQuery.isSuccess, documentsQuery.isSuccess]);

  // Synchronous recovery snapshot on unload; best-effort save when hidden.
  useEffect(() => {
    const onBeforeUnload = () => writeSnapshot();
    const onPageHide = () => writeSnapshot();
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        writeSnapshot();
        void saveLatestRef.current();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [scope]);

  // Flush best-effort on unmount and keep a recovery snapshot if changes remain.
  useEffect(() => {
    const activeScope = scope;
    return () => {
      clearAutosaveTimer();
      const current = draftRef.current;
      if (current?.dirty) {
        saveRecoverySnapshot(snapshotFromDraft(current, activeScope));
        const content =
          current.format === "rich-text" ? sanitizeRichTextHtml(current.content) : current.content;
        if (current.title.trim()) {
          void repository
            .updateDocument(activeScope, current.id, {
              title: current.title,
              content,
              language: current.language,
              favorite: current.favorite,
              projectId: current.projectId,
              baseVersion: current.baseVersion,
            })
            .then(() => clearRecoverySnapshot(activeScope, current.id))
            .catch(() => undefined);
        }
      }
    };
  }, [scope, repository]);

  return {
    documents,
    documentsQuery,
    preferences,
    draft,
    tabs,
    activeId,
    recovery,
    closeConfirm,
    notice,
    setNotice,
    openDocument,
    closeTab,
    forceCloseTab,
    setCloseConfirm,
    createDocument,
    duplicateActive,
    saveAsCopy,
    softDeleteActive,
    toggleFavorite,
    restoreRecovery,
    discardRecovery,
    updateDraft,
    updatePreference,
    saveNow,
    setDraftSnapshot,
  };
}

export type EditorSession = ReturnType<typeof useEditorSession>;
