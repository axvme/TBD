import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import clsx from "clsx";
import {
  Download,
  FileCode2,
  FileText,
  FolderInput,
  Maximize2,
  Minimize2,
  MoreVertical,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  Star,
  Trash2,
} from "lucide-react";
import type { NotepadFormat, WorkspaceDocument } from "@tbd/contracts";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent } from "../../components/ui/dialog";
import { queryKeys } from "../../lib/query-keys";
import { formatLocalTime, ownerScopeForUser } from "../../lib/scope";
import { useAppServices } from "../../services/context";
import { useAuthStore } from "../../stores/auth-store";
import { useShellStore } from "../../stores/shell-store";
import { CodeMirrorEditor, type CodeMirrorHandle, type CursorStatus } from "./CodeMirrorEditor";
import { DocumentLibrary } from "./DocumentLibrary";
import { DocumentTabs } from "./DocumentTabs";
import { FindReplaceBar, type FindReplaceApi } from "./FindReplaceBar";
import { MobileAccessoryBar, type AccessoryAction } from "./MobileAccessoryBar";
import { RichTextEditor } from "./RichTextEditor";
import {
  detectLanguage,
  getLanguageLabel,
  isKnownFilename,
  languageForFilename,
  languageOptionsForSelect,
  shouldHighlightDocument,
} from "./languages.js";
import {
  buildExportArtifact,
  downloadExportArtifact,
  exportKindsForFormat,
  ImportValidationError,
  isNotepadFormat,
  notepadFormatLabel,
  parseImportedFileBytes,
  printExportArtifact,
  type ExportKind,
} from "./import-export.js";
import { renderMarkdownToSafeHtml } from "./markdown.js";
import { richTextToPlainText } from "./rich-text.js";
import { countLines, countTextStats, lineEndingLabel } from "./text-stats.js";
import { useEditorSession, type SaveState } from "./useEditorSession.js";

export interface EditorWorkspaceProps {
  workspace: "notepad" | "code";
  requestedDocumentId?: string | null;
}

function saveStatusLabel(state: SaveState): string {
  switch (state) {
    case "saved":
      return "Tersimpan Lokal";
    case "dirty":
      return "Belum disimpan";
    case "saving":
      return "Menyimpan…";
    case "error":
      return "Gagal menyimpan lokal";
  }
}

function uniqueTitle(title: string, documents: WorkspaceDocument[], code: boolean): string {
  const trimmed = title.trim() || "Tanpa judul";
  const titles = new Set(documents.map((document) => document.title.trim().toLowerCase()));
  if (!titles.has(trimmed.toLowerCase())) return trimmed;
  if (code) {
    const dot = trimmed.lastIndexOf(".");
    const base = dot > 0 ? trimmed.slice(0, dot) : trimmed;
    const extension = dot > 0 ? trimmed.slice(dot) : "";
    let counter = 2;
    while (titles.has(`${base} (${counter})${extension}`.toLowerCase())) counter += 1;
    return `${base} (${counter})${extension}`;
  }
  let counter = 2;
  while (titles.has(`${trimmed} (${counter})`.toLowerCase())) counter += 1;
  return `${trimmed} (${counter})`;
}

function MarkdownPreview({ markdown }: { markdown: string }) {
  const html = useMemo(() => renderMarkdownToSafeHtml(markdown), [markdown]);
  return (
    <article
      aria-label="Pratinjau Markdown"
      className="tbd-markdown-preview min-h-full p-4 text-primary sm:p-5"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function EditorWorkspace({ workspace, requestedDocumentId = null }: EditorWorkspaceProps) {
  const { repository, logger } = useAppServices();
  const navigate = useNavigate();
  const authStatus = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const focusMode = useShellStore((state) => state.focusMode);
  const setFocusMode = useShellStore((state) => state.setFocusMode);
  const scope = ownerScopeForUser(authStatus === "account" ? user : null);

  const session = useEditorSession(workspace, scope, requestedDocumentId);
  const {
    documents,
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
  } = session;

  const projectsQuery = useQuery({
    queryKey: queryKeys.projects(scope),
    queryFn: () => repository.listProjects(scope),
  });

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [findOpen, setFindOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [moveOpen, setMoveOpen] = useState(false);
  const [moveProjectId, setMoveProjectId] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [cursor, setCursor] = useState<CursorStatus>({
    line: 1,
    column: 1,
    selectionLength: 0,
    selectionCount: 1,
  });
  const [gotoLine, setGotoLine] = useState("");
  const [savingNow, setSavingNow] = useState(false);

  const codeMirrorRef = useRef<CodeMirrorHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const saveNowRef = useRef(saveNow);
  saveNowRef.current = saveNow;
  const editorExists = Boolean(draft);
  const activeDraftId = draft?.id ?? null;

  const tabDocuments = useMemo(
    () =>
      tabs
        .map((id) => documents.find((document) => document.id === id) ?? null)
        .filter((document): document is WorkspaceDocument => document !== null),
    [documents, tabs],
  );

  const stats = useMemo(() => {
    if (!draft) return { words: 0, characters: 0, readingMinutes: 0 };
    const text =
      draft.format === "rich-text" ? richTextToPlainText(draft.content) : draft.content;
    return countTextStats(text);
  }, [draft]);

  const codeFindApi = useMemo<FindReplaceApi>(
    () => ({
      configure(query, replacement, options) {
        if (!codeMirrorRef.current) return { matchCount: 0, error: "Editor belum siap." };
        return codeMirrorRef.current.setSearch(query, replacement, options);
      },
      findNext: () => codeMirrorRef.current?.findNext() ?? false,
      findPrevious: () => codeMirrorRef.current?.findPrevious() ?? false,
      replaceNext(replacement) {
        if (!codeMirrorRef.current) return { replaced: false, error: "Editor belum siap." };
        return { replaced: codeMirrorRef.current.replaceNext(replacement) };
      },
      replaceAll(replacement) {
        if (!codeMirrorRef.current) return { count: 0, error: "Editor belum siap." };
        return codeMirrorRef.current.replaceAll(replacement);
      },
    }),
    [],
  );

  // Reset transient panel state when the active document changes.
  useEffect(() => {
    setFindOpen(false);
    setGotoLine("");
  }, [activeDraftId]);

  // Focus mode is local to the editor; restore the shell when leaving.
  useEffect(() => {
    return () => setFocusMode(false);
  }, [setFocusMode]);

  // Global editor shortcuts: Ctrl/Cmd+S saves, Ctrl/Cmd+F opens find/replace.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      if (mod && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void saveNowRef.current();
      } else if (mod && event.key.toLowerCase() === "f" && editorExists) {
        event.preventDefault();
        setFindOpen(true);
      } else if (event.key === "Escape" && useShellStore.getState().focusMode) {
        setFocusMode(false);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [editorExists, setFocusMode]);

  const handleCreateNotepad = async (format: NotepadFormat) => {
    const base =
      format === "rich-text"
        ? "Catatan Rich Text"
        : format === "markdown"
          ? "Catatan Markdown"
          : "Catatan Plain Text";
    const title = uniqueTitle(base, documents, false);
    setLibraryOpen(false);
    await createDocument({ title, format, content: "" });
  };

  const handleCreateCode = async (filename: string) => {
    const title = uniqueTitle(filename, documents, true);
    const language = languageForFilename(title) ?? detectLanguage(title, "");
    await createDocument({
      title,
      format: "code",
      content: "",
      language,
      originalFilename: title,
      unsupportedFormat: !isKnownFilename(title),
    });
    setLibraryOpen(false);
  };

  const handleImportFile = async (file: File) => {
    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseImportedFileBytes(new Uint8Array(buffer), file.name, workspace);
      const codeTarget = workspace === "code" || !isNotepadFormat(parsed.format);
      const title = uniqueTitle(parsed.title, documents, codeTarget);
      const created = await createDocument({
        title,
        format: parsed.format,
        content: parsed.content,
        language: parsed.language,
        originalFilename: parsed.originalFilename,
        unsupportedFormat: parsed.unsupportedFormat,
      });
      if (created) {
        setLibraryOpen(false);
        setNotice({
          type: "info",
          message:
            parsed.warnings.length > 0
              ? parsed.warnings.join(" ")
              : `File diimpor tanpa konversi: ${title}`,
        });
        if (workspace === "notepad" && parsed.format === "code") {
          navigate({ to: "/code-editor", search: { doc: created.id } });
        }
      }
    } catch (error) {
      logger.error("document.import_failed", { error });
      setNotice({
        type: "error",
        message:
          error instanceof ImportValidationError
            ? error.message
            : "Gagal mengimpor file. File asli tidak diubah dan tidak dihapus.",
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSaveNow = async () => {
    setSavingNow(true);
    await saveNow();
    setSavingNow(false);
  };

  const handleExport = (kind: ExportKind) => {
    if (!draft) return;
    setExportError(null);
    const artifact = buildExportArtifact(draft, kind);
    if (artifact.mode === "print") {
      const opened = printExportArtifact(artifact);
      if (!opened) {
        setExportError(
          "Popup diblokir browser. Izinkan popup untuk mencetak/menyimpan PDF, atau gunakan Ekspor HTML.",
        );
        return;
      }
      setExportOpen(false);
      setNotice({
        type: "info",
        message: "Dialog cetak dibuka. Pilih 'Simpan sebagai PDF' untuk menyimpan PDF.",
      });
      return;
    }
    downloadExportArtifact(artifact);
    setExportOpen(false);
    setNotice({ type: "info", message: `File diekspor: ${artifact.filename}` });
  };

  const openMoveDialog = () => {
    setMoveProjectId(draft?.projectId ?? "");
    setMoveOpen(true);
  };

  const handleMove = () => {
    updateDraft({ projectId: moveProjectId || null }, { immediate: true });
    setMoveOpen(false);
  };

  const handleDelete = async () => {
    setDeleteBusy(true);
    const removed = await softDeleteActive();
    setDeleteBusy(false);
    if (removed) {
      setDeleteOpen(false);
      setFindOpen(false);
    }
  };

  const mobileLibraryButtonLabel = workspace === "notepad" ? "Dokumen" : "File";
  const libraryDialogTitle = workspace === "notepad" ? "Dokumen lokal" : "File lokal";

  const library = (idPrefix: string) => (
    <DocumentLibrary
      workspace={workspace}
      documents={documents}
      activeId={activeId}
      idPrefix={idPrefix}
      onOpen={(id) => {
        setLibraryOpen(false);
        void openDocument(id);
      }}
      onCreateNotepad={(format) => void handleCreateNotepad(format)}
      onCreateCode={(filename) => void handleCreateCode(filename)}
      onImportClick={() => fileInputRef.current?.click()}
    />
  );

  const wordWrap = preferences.editorWordWrap;
  const lineNumbers = preferences.editorLineNumbers;
  const tabSize = preferences.editorTabSize;
  const fontSize = preferences.editorFontSize;
  const markdownViewMode = preferences.markdownViewMode;
  const lineEnding = draft ? lineEndingLabel(draft.content) : "—";
  const largeDocument = draft ? !shouldHighlightDocument(draft.content) : false;

  const textToolbar = draft ? (
    <div
      role="toolbar"
      aria-label="Toolbar editor teks"
      className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-2 py-2 sm:px-3"
    >
      <Button variant="secondary" size="sm" onClick={() => setFindOpen(true)}>
        <Search aria-hidden="true" className="h-4 w-4" />
        Cari / ganti
      </Button>
      <Button variant="ghost" size="sm" onClick={() => codeMirrorRef.current?.undo()}>
        Urungkan
      </Button>
      <Button variant="ghost" size="sm" onClick={() => codeMirrorRef.current?.redo()}>
        Ulangi
      </Button>

      {draft.format === "markdown" ? (
        <div
          role="group"
          aria-label="Tampilan Markdown"
          className="flex items-center gap-0.5 rounded-control border border-line bg-app p-0.5"
        >
          {(
            [
              { value: "editor", label: "Editor" },
              { value: "preview", label: "Pratinjau" },
              { value: "split", label: "Split" },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={markdownViewMode === option.value}
              onClick={() => void updatePreference({ markdownViewMode: option.value })}
              className={clsx(
                "min-h-8 rounded-control px-2.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                markdownViewMode === option.value
                  ? "bg-elevated text-primary"
                  : "text-secondary hover:text-primary",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}

      <label className="flex min-h-10 cursor-pointer items-center gap-1.5 text-xs text-primary">
        <input
          type="checkbox"
          checked={wordWrap}
          onChange={(event) => void updatePreference({ editorWordWrap: event.target.checked })}
          className="h-4 w-4"
        />
        Word wrap
      </label>
      <label className="flex min-h-10 cursor-pointer items-center gap-1.5 text-xs text-primary">
        <input
          type="checkbox"
          checked={lineNumbers}
          onChange={(event) => void updatePreference({ editorLineNumbers: event.target.checked })}
          className="h-4 w-4"
        />
        Nomor baris
      </label>
      <label className="flex items-center gap-1.5 text-xs text-primary">
        Tab
        <select
          aria-label="Tab size"
          value={tabSize}
          onChange={(event) =>
            void updatePreference({
              editorTabSize: Number(event.target.value) as 2 | 4 | 8,
            })
          }
          className="min-h-9 rounded-control border border-line bg-surface px-2 text-xs text-primary"
        >
          <option value={2}>2</option>
          <option value={4}>4</option>
          <option value={8}>8</option>
        </select>
      </label>
      <label className="flex items-center gap-1.5 text-xs text-primary">
        Font
        <select
          aria-label="Ukuran font editor"
          value={fontSize}
          onChange={(event) =>
            void updatePreference({ editorFontSize: Number(event.target.value) })
          }
          className="min-h-9 rounded-control border border-line bg-surface px-2 text-xs text-primary"
        >
          {[12, 14, 16, 18, 20, 24].map((size) => (
            <option key={size} value={size}>
              {size}px
            </option>
          ))}
        </select>
      </label>
    </div>
  ) : null;

  const codeToolbar = draft ? (
    <div
      role="toolbar"
      aria-label="Toolbar Code Editor"
      className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-2 py-2 sm:px-3"
    >
      <label className="flex items-center gap-1.5 text-xs text-primary">
        Bahasa
        <select
          aria-label="Bahasa"
          value={draft.language}
          onChange={(event) => updateDraft({ language: event.target.value })}
          className="min-h-10 rounded-control border border-line bg-surface px-2 text-xs text-primary"
        >
          {languageOptionsForSelect().map((language) => (
            <option key={language.value} value={language.value}>
              {language.label}
            </option>
          ))}
        </select>
      </label>
      <Button variant="secondary" size="sm" onClick={() => setFindOpen(true)}>
        <Search aria-hidden="true" className="h-4 w-4" />
        Cari / ganti
      </Button>
      <Button variant="ghost" size="sm" onClick={() => codeMirrorRef.current?.undo()}>
        Urungkan
      </Button>
      <Button variant="ghost" size="sm" onClick={() => codeMirrorRef.current?.redo()}>
        Ulangi
      </Button>
      <div className="flex items-center gap-1">
        <label htmlFor="code-goto-line" className="text-xs text-primary">
          Ke baris
        </label>
        <input
          id="code-goto-line"
          type="number"
          min={1}
          value={gotoLine}
          onChange={(event) => setGotoLine(event.target.value)}
          className="min-h-10 w-20 rounded-control border border-line bg-surface px-2 text-xs text-primary"
          placeholder="1"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            const line = Number(gotoLine);
            if (Number.isFinite(line)) codeMirrorRef.current?.goToLine(line);
          }}
        >
          Buka
        </Button>
      </div>
      <label className="flex min-h-10 cursor-pointer items-center gap-1.5 text-xs text-primary">
        <input
          type="checkbox"
          checked={wordWrap}
          onChange={(event) => void updatePreference({ editorWordWrap: event.target.checked })}
          className="h-4 w-4"
        />
        Word wrap
      </label>
      <label className="flex min-h-10 cursor-pointer items-center gap-1.5 text-xs text-primary">
        <input
          type="checkbox"
          checked={lineNumbers}
          onChange={(event) => void updatePreference({ editorLineNumbers: event.target.checked })}
          className="h-4 w-4"
        />
        Nomor baris
      </label>
      <label className="flex items-center gap-1.5 text-xs text-primary">
        Tab
        <select
          aria-label="Tab size"
          value={tabSize}
          onChange={(event) =>
            void updatePreference({
              editorTabSize: Number(event.target.value) as 2 | 4 | 8,
            })
          }
          className="min-h-9 rounded-control border border-line bg-surface px-2 text-xs text-primary"
        >
          <option value={2}>2</option>
          <option value={4}>4</option>
          <option value={8}>8</option>
        </select>
      </label>
      <label className="flex items-center gap-1.5 text-xs text-primary">
        Font
        <select
          aria-label="Ukuran font editor"
          value={fontSize}
          onChange={(event) =>
            void updatePreference({ editorFontSize: Number(event.target.value) })
          }
          className="min-h-9 rounded-control border border-line bg-surface px-2 text-xs text-primary"
        >
          {[12, 14, 16, 18, 20, 24].map((size) => (
            <option key={size} value={size}>
              {size}px
            </option>
          ))}
        </select>
      </label>
      <span
        title="Language service (LSP) belum disediakan pada Stage 02"
        className="inline-flex min-h-8 items-center rounded-full border border-line px-2.5 text-xs text-secondary"
      >
        LSP: tidak aktif
      </span>
    </div>
  ) : null;

  const accessoryActions: AccessoryAction[] = [];
  if (draft && draft.format !== "rich-text") {
    if (draft.format === "markdown") {
      accessoryActions.push(
        {
          label: "Sisipkan heading",
          title: "Sisipkan heading",
          onAction: () => codeMirrorRef.current?.insertText("## "),
          children: "H",
        },
        {
          label: "Sisipkan tebal",
          title: "Sisipkan tebal",
          onAction: () => codeMirrorRef.current?.insertText("**tebal**"),
          children: "B",
        },
        {
          label: "Sisipkan miring",
          title: "Sisipkan miring",
          onAction: () => codeMirrorRef.current?.insertText("*miring*"),
          children: "I",
        },
        {
          label: "Sisipkan kode inline",
          title: "Sisipkan kode inline",
          onAction: () => codeMirrorRef.current?.insertText("`kode`"),
          children: "<>",
        },
        {
          label: "Sisipkan tautan",
          title: "Sisipkan tautan",
          onAction: () => codeMirrorRef.current?.insertText("[tautan](https://)"),
          children: "Link",
        },
        {
          label: "Sisipkan daftar",
          title: "Sisipkan daftar",
          onAction: () => codeMirrorRef.current?.insertText("- "),
          children: "•",
        },
        {
          label: "Sisipkan blok kode",
          title: "Sisipkan blok kode",
          onAction: () => codeMirrorRef.current?.insertText("```\n\n```"),
          children: "{}",
        },
      );
    } else if (draft.format === "plain-text") {
      accessoryActions.push({
        label: "Sisipkan tab",
        title: "Sisipkan tab",
        onAction: () => codeMirrorRef.current?.insertText(" ".repeat(tabSize)),
        children: "Tab",
      });
    } else {
      accessoryActions.push(
        {
          label: "Sisipkan tab",
          title: "Sisipkan tab",
          onAction: () => codeMirrorRef.current?.insertText(" ".repeat(tabSize)),
          children: "Tab",
        },
        {
          label: "Sisipkan kurung kurawal",
          title: "Sisipkan {}",
          onAction: () => codeMirrorRef.current?.insertText("{}"),
          children: "{}",
        },
        {
          label: "Sisipkan tanda kurung",
          title: "Sisipkan ()",
          onAction: () => codeMirrorRef.current?.insertText("()"),
          children: "()",
        },
        {
          label: "Sisipkan titik koma",
          title: "Sisipkan ;",
          onAction: () => codeMirrorRef.current?.insertText(";"),
          children: ";",
        },
        {
          label: "Sisipkan tanda sama dengan",
          title: "Sisipkan =",
          onAction: () => codeMirrorRef.current?.insertText(" = "),
          children: "=",
        },
        {
          label: "Sisipkan tanda kutip",
          title: 'Sisipkan ""',
          onAction: () => codeMirrorRef.current?.insertText('""'),
          children: '""',
        },
      );
    }
    accessoryActions.push(
      {
        label: "Undo",
        title: "Urungkan",
        onAction: () => codeMirrorRef.current?.undo(),
        children: "↶",
      },
      {
        label: "Redo",
        title: "Ulangi",
        onAction: () => codeMirrorRef.current?.redo(),
        children: "↷",
      },
      {
        label: "Cari",
        title: "Cari / ganti",
        onAction: () => setFindOpen(true),
        children: "Cari",
      },
    );
  }

  const workspaceCard = (
    <div className="flex min-h-0 flex-1 overflow-hidden rounded-panel border border-line bg-surface">
      <aside
        aria-label={workspace === "notepad" ? "Panel dokumen" : "Panel file"}
        className="hidden w-64 shrink-0 flex-col border-r border-line bg-sidebar lg:flex"
      >
        {library("desktop")}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <DocumentTabs
          tabs={tabDocuments}
          activeId={activeId}
          activeDirty={Boolean(draft?.dirty)}
          onSelect={(id) => void openDocument(id)}
          onClose={(id) => void closeTab(id)}
          onNew={() => setLibraryOpen(true)}
          newLabel={workspace === "notepad" ? "Buka daftar dokumen untuk membuat baru" : "Buka explorer file untuk membuat file baru"}
        />

        {draft ? (
          <div
            id="editor-panel"
            role="tabpanel"
            aria-labelledby={`doc-tab-${draft.id}`}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="space-y-2 border-b border-line bg-surface px-3 py-2.5 sm:px-4">
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="document-title-input" className="sr-only">
                  {workspace === "notepad" ? "Judul dokumen" : "Nama file"}
                </label>
                <input
                  id="document-title-input"
                  type="text"
                  value={draft.title}
                  onChange={(event) => updateDraft({ title: event.target.value })}
                  aria-label={workspace === "notepad" ? "Judul dokumen" : "Nama file"}
                  aria-invalid={draft.saveState === "error" && Boolean(draft.saveError)}
                  maxLength={200}
                  autoComplete="off"
                  className="min-h-10 min-w-0 flex-1 basis-48 rounded-control border border-line bg-surface px-3 text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={draft.favorite ? "Hapus dari favorit" : "Tandai favorit"}
                  aria-pressed={draft.favorite}
                  title={draft.favorite ? "Hapus dari favorit" : "Tandai favorit"}
                  onClick={() => void toggleFavorite()}
                >
                  <Star
                    aria-hidden="true"
                    className={clsx("h-5 w-5", draft.favorite && "fill-warning text-warning")}
                  />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleSaveNow()}
                  disabled={savingNow}
                  title="Simpan sekarang (Ctrl+S)"
                >
                  <Save aria-hidden="true" className="h-4 w-4" />
                  {savingNow ? "Menyimpan…" : "Simpan"}
                </Button>
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <Button variant="secondary" size="sm" aria-label="Aksi dokumen">
                      <MoreVertical aria-hidden="true" className="h-4 w-4" />
                      <span className="hidden sm:inline">Aksi</span>
                    </Button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content
                      align="end"
                      sideOffset={6}
                      className="z-50 min-w-52 rounded-panel border border-line bg-elevated p-1 text-sm text-primary shadow-overlay"
                    >
                      <DropdownMenu.Item
                        onSelect={() => void duplicateActive()}
                        className="flex min-h-10 cursor-pointer items-center gap-2 rounded-control px-3 outline-none hover:bg-surface focus:bg-surface"
                      >
                        <FileText aria-hidden="true" className="h-4 w-4" />
                        Duplikat
                      </DropdownMenu.Item>
                      <DropdownMenu.Item
                        onSelect={openMoveDialog}
                        className="flex min-h-10 cursor-pointer items-center gap-2 rounded-control px-3 outline-none hover:bg-surface focus:bg-surface"
                      >
                        <FolderInput aria-hidden="true" className="h-4 w-4" />
                        Pindah proyek…
                      </DropdownMenu.Item>
                      <DropdownMenu.Item
                        onSelect={() => {
                          setExportError(null);
                          setExportOpen(true);
                        }}
                        className="flex min-h-10 cursor-pointer items-center gap-2 rounded-control px-3 outline-none hover:bg-surface focus:bg-surface"
                      >
                        <Download aria-hidden="true" className="h-4 w-4" />
                        Ekspor / Cetak…
                      </DropdownMenu.Item>
                      <DropdownMenu.Separator className="my-1 h-px bg-line" />
                      <DropdownMenu.Item
                        onSelect={() => setDeleteOpen(true)}
                        className="flex min-h-10 cursor-pointer items-center gap-2 rounded-control px-3 text-danger outline-none hover:bg-surface focus:bg-surface"
                      >
                        <Trash2 aria-hidden="true" className="h-4 w-4" />
                        Hapus…
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span
                  data-testid="document-save-status"
                  role="status"
                  aria-live="polite"
                  className={clsx(
                    "inline-flex items-center gap-1.5 font-medium",
                    draft.saveState === "error"
                      ? "text-danger"
                      : draft.saveState === "saved"
                        ? "text-success"
                        : "text-warning",
                  )}
                >
                  {saveStatusLabel(draft.saveState)}
                </span>
                {draft.dirty ? (
                  <span
                    data-testid="unsaved-indicator"
                    aria-label="Perubahan belum tersimpan"
                    className="inline-flex items-center gap-1.5 text-warning"
                  >
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-warning" />
                    Belum tersimpan
                  </span>
                ) : null}
                <span className="text-secondary">
                  {workspace === "notepad"
                    ? notepadFormatLabel(draft.format)
                    : getLanguageLabel(draft.language)}
                </span>
                <span className="text-secondary">Diperbarui {formatLocalTime(draft.updatedAt)}</span>
                {draft.unsupportedFormat ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-warning px-2 py-0.5 text-warning">
                    <ShieldAlert aria-hidden="true" className="h-3.5 w-3.5" />
                    Format tidak dikenal — konten dipertahankan
                  </span>
                ) : null}
                {largeDocument ? (
                  <span className="text-warning">
                    Dokumen besar: penyorotan sintaks dinonaktifkan sementara.
                  </span>
                ) : null}
              </div>

              {draft.saveState === "error" && draft.saveError ? (
                <div
                  role="alert"
                  className="flex flex-wrap items-center gap-2 rounded-control border border-danger bg-app px-3 py-2 text-xs text-danger"
                >
                  <span className="flex-1">{draft.saveError}</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void handleSaveNow()}
                    disabled={savingNow}
                  >
                    Coba simpan lagi
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => void saveAsCopy()}>
                    Simpan sebagai salinan
                  </Button>
                </div>
              ) : null}

              {draft.unsupportedFormat ? (
                <p
                  role="status"
                  className="rounded-control border border-warning bg-app px-3 py-2 text-xs text-secondary"
                >
                  File ini memiliki format yang tidak dikenal atau belum didukung. Konten asli
                  dipertahankan tanpa konversi; Anda tetap dapat mengedit teks secara manual.
                  {draft.originalFilename
                    ? ` Nama file asli: ${draft.originalFilename}.`
                    : ""}
                </p>
              ) : null}
            </div>

            {recovery ? (
              <div
                role="status"
                aria-label="Draf pemulihan"
                className="flex flex-wrap items-center gap-2 border-b border-line bg-app px-3 py-2 text-xs text-primary sm:px-4"
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0 text-warning" />
                <span className="flex-1">
                  Ada perubahan lokal yang belum tersimpan dari sesi sebelumnya
                  {recovery.savedAt ? ` (${formatLocalTime(recovery.savedAt)})` : ""}.
                </span>
                <Button size="sm" onClick={restoreRecovery}>
                  Pulihkan perubahan
                </Button>
                <Button size="sm" variant="secondary" onClick={discardRecovery}>
                  Buang draf pemulihan
                </Button>
              </div>
            ) : null}

            {draft.format === "rich-text" ? (
              <RichTextEditor
                key={draft.id}
                content={draft.content}
                onChange={(html) => updateDraft({ content: html })}
                ariaLabel={`Isi dokumen ${draft.title}`}
                fontSize={fontSize}
                findOpen={findOpen}
                onFindOpen={() => setFindOpen(true)}
                onFindClose={() => setFindOpen(false)}
              />
            ) : draft.format === "markdown" || draft.format === "plain-text" ? (
              <>
                {textToolbar}
                <FindReplaceBar
                  open={findOpen}
                  onClose={() => setFindOpen(false)}
                  api={codeFindApi}
                />
                <div
                  className={clsx(
                    "flex min-h-[45vh] flex-1 flex-col",
                    draft.format === "markdown" && markdownViewMode === "split"
                      ? "md:grid md:grid-cols-2 md:divide-x md:divide-line"
                      : "",
                  )}
                >
                  <div
                    className={clsx(
                      "min-h-0 min-w-0 flex-1",
                      draft.format === "markdown" && markdownViewMode === "split"
                        ? "h-[42vh] min-h-[260px] md:h-auto"
                        : "h-[52vh] min-h-[300px]",
                      draft.format === "markdown" &&
                        markdownViewMode === "preview" &&
                        "hidden",
                    )}
                  >
                    <CodeMirrorEditor
                      key={`${draft.id}-${draft.format}`}
                      ref={codeMirrorRef}
                      value={draft.content}
                      onChange={(content) => updateDraft({ content })}
                      languageId={draft.format === "markdown" ? "markdown" : "plaintext"}
                      ariaLabel={
                        draft.format === "markdown"
                          ? `Editor Markdown ${draft.title}`
                          : `Editor teks ${draft.title}`
                      }
                      fontSize={fontSize}
                      wordWrap={wordWrap}
                      showLineNumbers={lineNumbers}
                      tabSize={tabSize}
                      onCursorChange={setCursor}
                    />
                  </div>
                  {draft.format === "markdown" ? (
                    <div
                      className={clsx(
                        "min-h-0 min-w-0 overflow-auto bg-surface",
                        markdownViewMode === "split"
                          ? "h-[42vh] min-h-[260px] md:h-auto"
                          : "h-[52vh] min-h-[300px] flex-1",
                        markdownViewMode === "editor" && "hidden",
                      )}
                    >
                      <MarkdownPreview markdown={draft.content} />
                    </div>
                  ) : null}
                </div>
                {accessoryActions.length > 0 ? (
                  <MobileAccessoryBar actions={accessoryActions} />
                ) : null}
              </>
            ) : (
              <>
                {codeToolbar}
                <FindReplaceBar
                  open={findOpen}
                  onClose={() => setFindOpen(false)}
                  api={codeFindApi}
                />
                <div className="h-[52vh] min-h-[300px] min-w-0 flex-1">
                  <CodeMirrorEditor
                    key={draft.id}
                    ref={codeMirrorRef}
                    value={draft.content}
                    onChange={(content) => updateDraft({ content })}
                    languageId={draft.language}
                    ariaLabel={`Editor kode ${draft.title}`}
                    fontSize={fontSize}
                    wordWrap={wordWrap}
                    showLineNumbers={lineNumbers}
                    tabSize={tabSize}
                    onCursorChange={setCursor}
                  />
                </div>
                {accessoryActions.length > 0 ? (
                  <MobileAccessoryBar actions={accessoryActions} />
                ) : null}
              </>
            )}

            <div
              role="group"
              aria-label="Status editor"
              className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line bg-app px-3 py-1.5 text-[11px] text-secondary sm:px-4"
            >
              {draft.format === "code" ? (
                <>
                  <span>
                    Baris {cursor.line}, Kolom {cursor.column}
                  </span>
                  {cursor.selectionLength > 0 ? (
                    <span>
                      {cursor.selectionLength} karakter dipilih
                      {cursor.selectionCount > 1 ? ` (${cursor.selectionCount} kursor)` : ""}
                    </span>
                  ) : null}
                  <span>Indentasi: {tabSize} spasi</span>
                  <span>Encoding: UTF-8</span>
                  <span>Line ending: {lineEnding}</span>
                  <span>Bahasa: {getLanguageLabel(draft.language)}</span>
                  <span>Word wrap: {wordWrap ? "Aktif" : "Nonaktif"}</span>
                  <span>{countLines(draft.content)} baris</span>
                  <span>Language service (LSP): tidak aktif</span>
                </>
              ) : (
                <>
                  <span>
                    {stats.words} kata · {stats.characters} karakter · {stats.readingMinutes}{" "}
                    menit baca
                  </span>
                  <span>
                    {notepadFormatLabel(draft.format)}
                    {draft.format === "markdown" ? " (CommonMark + GFM)" : ""}
                  </span>
                  {draft.format !== "rich-text" ? (
                    <>
                      <span>Line ending: {lineEnding}</span>
                      <span>Encoding: UTF-8</span>
                      <span>{countLines(draft.content)} baris</span>
                    </>
                  ) : null}
                </>
              )}
              <span className="ml-auto inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={clsx(
                    "h-2 w-2 rounded-full",
                    draft.saveState === "saved"
                      ? "bg-success"
                      : draft.saveState === "error"
                        ? "bg-danger"
                        : "bg-warning",
                  )}
                />
                {saveStatusLabel(draft.saveState)}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            {workspace === "notepad" ? (
              <FileText aria-hidden="true" className="h-8 w-8 text-secondary" />
            ) : (
              <FileCode2 aria-hidden="true" className="h-8 w-8 text-secondary" />
            )}
            <h2 className="text-base font-semibold text-primary">Belum ada dokumen terbuka</h2>
            <p className="max-w-md text-sm text-secondary">
              {workspace === "notepad"
                ? "Pilih atau buat catatan Rich Text, Markdown, atau Plain Text di panel dokumen. Semua data tetap lokal dan dapat digunakan tanpa AI."
                : "Pilih atau buat file kode di Explorer file. Penyorotan sintaks berjalan lokal; language service (LSP), terminal, debugger, dan eksekusi kode tidak aktif pada Stage 02."}
            </p>
            <div className="flex flex-wrap justify-center gap-2 lg:hidden">
              <Button variant="secondary" onClick={() => setLibraryOpen(true)}>
                {workspace === "notepad" ? "Buka daftar dokumen" : "Buka explorer file"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      data-testid="editor-workspace"
      data-workspace={workspace}
      data-document-id={draft?.id ?? ""}
      className={clsx(
        "flex flex-col",
        focusMode
          ? "h-screen w-full gap-0 bg-app p-2 sm:p-4"
          : "mx-auto min-h-[70vh] w-full max-w-[1440px] gap-3",
      )}
    >
      {focusMode ? (
        <div className="flex items-center justify-between gap-2 pb-2">
          <p className="truncate text-xs text-secondary">
            Mode fokus · {draft ? draft.title : workspace === "notepad" ? "Notepad" : "Code Editor"}
          </p>
          <Button variant="secondary" size="sm" onClick={() => setFocusMode(false)}>
            <Minimize2 aria-hidden="true" className="h-4 w-4" />
            Keluar mode fokus
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-medium text-accent">
              {workspace === "notepad" ? "Notepad" : "Code Editor"}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {workspace === "notepad" ? "Professional Notepad" : "Professional Code Editor"}
            </h1>
            <p className="max-w-3xl text-sm text-secondary">
              {workspace === "notepad"
                ? "Tulis catatan Rich Text, Markdown, dan Plain Text secara lokal. Tersimpan otomatis di perangkat ini; tidak ada konten yang dikirim ke AI atau cloud."
                : "Edit file kode lokal dengan CodeMirror 6, tab, pencarian, dan penyorotan sintaks. Tanpa AI, terminal, debugger, atau LSP."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="lg:hidden"
              aria-label={
                workspace === "notepad" ? "Buka daftar dokumen" : "Buka explorer file"
              }
              onClick={() => setLibraryOpen(true)}
            >
              {mobileLibraryButtonLabel}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setFocusMode(true)}>
              <Maximize2 aria-hidden="true" className="h-4 w-4" />
              Mode fokus
            </Button>
          </div>
        </div>
      )}

      {notice ? (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={clsx(
            "flex items-start gap-2 rounded-panel border px-3 py-2 text-sm",
            notice.type === "error"
              ? "border-danger bg-surface text-danger"
              : "border-line bg-surface text-primary",
          )}
        >
          <span className="flex-1">{notice.message}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="min-h-8 rounded-control px-2 text-xs text-secondary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Tutup
          </button>
        </div>
      ) : null}

      {workspaceCard}

      <input
        ref={fileInputRef}
        type="file"
        data-testid="import-file-input"
        aria-label="Pilih file untuk diimpor"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleImportFile(file);
        }}
      />

      <Dialog open={libraryOpen} onOpenChange={setLibraryOpen}>
        <DialogContent
          title={libraryDialogTitle}
          description="Pilih dokumen lokal atau buat/impor file baru. Data tetap di perangkat ini."
          className="sm:max-w-md"
        >
          {library("mobile")}
        </DialogContent>
      </Dialog>

      <Dialog open={closeConfirm !== null} onOpenChange={(open) => !open && setCloseConfirm(null)}>
        <DialogContent
          title="Perubahan belum tersimpan"
          description="Dokumen ini memiliki perubahan yang belum berhasil disimpan."
        >
          <p className="text-sm text-secondary">
            Draf pemulihan tetap disimpan di perangkat ini jika Anda menutup tab tanpa menyimpan.
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setCloseConfirm(null)}>
              Batal
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                const target = closeConfirm;
                if (!target) return;
                const saved = await saveNow();
                if (saved) await forceCloseTab(target);
              }}
            >
              Simpan ulang
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                const target = closeConfirm;
                if (target) void forceCloseTab(target);
              }}
            >
              Tutup tanpa menyimpan
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={moveOpen} onOpenChange={setMoveOpen}>
        <DialogContent
          title="Pindah dokumen ke proyek"
          description="Pilih proyek lokal tujuan atau lepaskan dari proyek. Perubahan disimpan lokal."
        >
          <label htmlFor="move-project-select" className="block text-sm font-medium text-primary">
            Proyek tujuan
          </label>
          <select
            id="move-project-select"
            value={moveProjectId}
            onChange={(event) => setMoveProjectId(event.target.value)}
            className="mt-1.5 min-h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-primary"
          >
            <option value="">Tanpa proyek</option>
            {(projectsQuery.data ?? []).map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setMoveOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleMove}>Simpan lokasi</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent
          title="Ekspor / Cetak dokumen"
          description="Ekspor memakai konten lokal saat ini. PDF dibuat melalui dialog cetak browser (Simpan sebagai PDF)."
        >
          {exportError ? (
            <p role="alert" className="mb-3 rounded-control border border-danger px-3 py-2 text-sm text-danger">
              {exportError}
            </p>
          ) : null}
          <div className="space-y-2">
            {draft
              ? exportKindsForFormat(draft.format).map((option) => (
                  <Button
                    key={option.kind}
                    variant="secondary"
                    className="w-full justify-start"
                    onClick={() => handleExport(option.kind)}
                  >
                    <Download aria-hidden="true" className="h-4 w-4" />
                    {option.label}
                  </Button>
                ))
              : null}
          </div>
          <div className="mt-4 flex justify-end">
            <Button variant="ghost" onClick={() => setExportOpen(false)}>
              Batal
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={(open) => !deleteBusy && setDeleteOpen(open)}>
        <DialogContent
          title="Hapus dokumen"
          description="Dokumen akan dipindahkan ke Sampah lokal, bukan dihapus permanen. Dapat dipulihkan dari halaman File."
        >
          {draft ? (
            <p className="text-sm text-primary">
              Hapus <span className="font-semibold">{draft.title}</span> ke Sampah lokal?
            </p>
          ) : null}
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" disabled={deleteBusy} onClick={() => setDeleteOpen(false)}>
              Batal
            </Button>
            <Button variant="danger" disabled={deleteBusy} onClick={() => void handleDelete()}>
              {deleteBusy ? "Memindahkan…" : "Hapus ke Sampah"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
