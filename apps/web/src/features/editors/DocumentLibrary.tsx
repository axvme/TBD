import { useState, type FormEvent } from "react";
import clsx from "clsx";
import {
  Code2,
  FileCode2,
  FileText,
  NotebookPen,
  Search,
  Star,
  Upload,
} from "lucide-react";
import type { NotepadFormat, WorkspaceDocument } from "@tbd/contracts";
import { Button } from "../../components/ui/button";
import { formatLocalTime } from "../../lib/scope";
import { getLanguageLabel } from "./languages.js";
import { notepadFormatLabel } from "./import-export.js";

export interface DocumentLibraryProps {
  workspace: "notepad" | "code";
  documents: WorkspaceDocument[];
  activeId: string | null;
  idPrefix: string;
  onOpen: (id: string) => void;
  onCreateNotepad: (format: NotepadFormat) => void;
  onCreateCode: (filename: string) => void;
  onImportClick: () => void;
}

export function DocumentLibrary({
  workspace,
  documents,
  activeId,
  idPrefix,
  onOpen,
  onCreateNotepad,
  onCreateCode,
  onImportClick,
}: DocumentLibraryProps) {
  const [filter, setFilter] = useState("");
  const [filename, setFilename] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const normalizedFilter = filter.trim().toLowerCase();
  const visibleDocuments = normalizedFilter
    ? documents.filter((document) => document.title.toLowerCase().includes(normalizedFilter))
    : documents;

  const handleCreateCode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = filename.trim();
    if (!trimmed) {
      setFormError("Nama file wajib diisi.");
      return;
    }
    setFormError(null);
    onCreateCode(trimmed);
    setFilename("");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="space-y-3 border-b border-line p-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-primary">
            {workspace === "notepad" ? "Dokumen" : "Explorer file"}
          </h2>
          <Button variant="secondary" size="sm" onClick={onImportClick}>
            <Upload aria-hidden="true" className="h-4 w-4" />
            Impor file
          </Button>
        </div>

        {workspace === "notepad" ? (
          <div className="grid gap-1.5">
            <button
              type="button"
              onClick={() => onCreateNotepad("rich-text")}
              className="flex min-h-10 items-center gap-2 rounded-control border border-line bg-surface px-2.5 text-left text-xs font-medium text-primary hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <NotebookPen aria-hidden="true" className="h-4 w-4 text-accent" />
              Catatan Rich Text baru
            </button>
            <button
              type="button"
              onClick={() => onCreateNotepad("markdown")}
              className="flex min-h-10 items-center gap-2 rounded-control border border-line bg-surface px-2.5 text-left text-xs font-medium text-primary hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <FileText aria-hidden="true" className="h-4 w-4 text-accent" />
              Catatan Markdown baru
            </button>
            <button
              type="button"
              onClick={() => onCreateNotepad("plain-text")}
              className="flex min-h-10 items-center gap-2 rounded-control border border-line bg-surface px-2.5 text-left text-xs font-medium text-primary hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <FileText aria-hidden="true" className="h-4 w-4 text-secondary" />
              Catatan Plain Text baru
            </button>
          </div>
        ) : (
          <form className="space-y-2" onSubmit={handleCreateCode} noValidate>
            <label
              htmlFor={`${idPrefix}-new-code-filename`}
              className="block text-xs font-medium text-primary"
            >
              Nama file baru
            </label>
            <div className="flex gap-1.5">
              <input
                id={`${idPrefix}-new-code-filename`}
                type="text"
                value={filename}
                onChange={(event) => setFilename(event.target.value)}
                placeholder="contoh: app.ts"
                maxLength={200}
                autoComplete="off"
                className="min-h-10 min-w-0 flex-1 rounded-control border border-line bg-surface px-2.5 text-sm text-primary placeholder:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
              <Button type="submit" size="sm">
                <Code2 aria-hidden="true" className="h-4 w-4" />
                Buat
              </Button>
            </div>
            {formError ? (
              <p role="alert" className="text-xs text-danger">
                {formError}
              </p>
            ) : (
              <p className="text-xs text-secondary">
                Bahasa terdeteksi dari ekstensi file; dapat diubah setelah file dibuka.
              </p>
            )}
          </form>
        )}

        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
          />
          <label htmlFor={`${idPrefix}-document-search`} className="sr-only">
            {workspace === "notepad" ? "Cari dokumen lokal" : "Cari file lokal"}
          </label>
          <input
            id={`${idPrefix}-document-search`}
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder={workspace === "notepad" ? "Cari dokumen lokal…" : "Cari file lokal…"}
            className="min-h-10 w-full rounded-control border border-line bg-surface pl-8 pr-3 text-sm text-primary placeholder:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {documents.length === 0 ? (
          <p className="p-2 text-xs text-secondary">
            {workspace === "notepad"
              ? "Belum ada catatan lokal. Buat catatan Rich Text, Markdown, atau Plain Text."
              : "Belum ada file kode lokal. Buat file baru atau impor file teks."}
          </p>
        ) : visibleDocuments.length === 0 ? (
          <p className="p-2 text-xs text-secondary">Tidak ada dokumen yang cocok dengan pencarian.</p>
        ) : (
          <ul className="space-y-0.5" aria-label="Daftar dokumen lokal">
            {visibleDocuments.map((document) => {
              const active = document.id === activeId;
              return (
                <li key={document.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(document.id)}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "flex w-full items-start gap-2 rounded-control px-2 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                      active
                        ? "bg-elevated text-primary"
                        : "text-secondary hover:bg-surface hover:text-primary",
                    )}
                  >
                    {workspace === "notepad" ? (
                      <FileText aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <FileCode2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span
                          className={clsx(
                            "truncate text-sm",
                            active ? "font-medium text-primary" : "text-primary",
                          )}
                        >
                          {document.title}
                        </span>
                        {document.favorite ? (
                          <Star
                            aria-label="Favorit"
                            className="h-3.5 w-3.5 shrink-0 fill-warning text-warning"
                          />
                        ) : null}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-secondary">
                        {workspace === "notepad"
                          ? notepadFormatLabel(document.format)
                          : getLanguageLabel(document.language)}
                        {document.unsupportedFormat ? " · format tidak dikenal" : ""} ·{" "}
                        {formatLocalTime(document.updatedAt)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
