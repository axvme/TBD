import type { NotepadFormat, WorkspaceDocument } from "@tbd/contracts";
import {
  detectLanguage,
  extensionForLanguage,
  languageForFilename,
  MAX_IMPORT_BYTES,
  PLAINTEXT_LANGUAGE,
} from "./languages.js";
import { buildMarkdownExportHtml } from "./markdown.js";
import { buildRichTextExportHtml, richTextToPlainText } from "./rich-text.js";

export class ImportValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImportValidationError";
  }
}

export interface ImportedDocumentDraft {
  title: string;
  format: "rich-text" | "markdown" | "plain-text" | "code";
  language: string;
  content: string;
  originalFilename: string;
  unsupportedFormat: boolean;
  warnings: string[];
}

function basename(filename: string): string {
  return filename.split(/[\\/]/).pop()?.trim() ?? "";
}

/**
 * Parses imported file bytes without silently converting or discarding content.
 * Binary files and invalid UTF-8 are rejected; the original file is untouched.
 */
export function parseImportedFileBytes(
  bytes: Uint8Array,
  filename: string,
  workspace: "notepad" | "code",
): ImportedDocumentDraft {
  const safeName = basename(filename);
  if (!safeName) throw new ImportValidationError("Nama file kosong. File tidak diimpor.");
  if (bytes.byteLength === 0) {
    throw new ImportValidationError("File kosong tidak dapat diimpor. File asli tidak diubah.");
  }
  if (bytes.byteLength > MAX_IMPORT_BYTES) {
    throw new ImportValidationError(
      `File terlalu besar (maksimum ${Math.round(MAX_IMPORT_BYTES / 1000)} KB). File asli tidak diubah dan tidak diimpor.`,
    );
  }
  if (bytes.includes(0)) {
    throw new ImportValidationError(
      "File terdeteksi biner atau formatnya tidak didukung sebagai teks. File asli tidak diubah dan tidak diimpor.",
    );
  }
  let content: string;
  try {
    // ignoreBOM=true keeps a leading UTF-8 BOM as content instead of silently stripping it.
    content = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    throw new ImportValidationError(
      "Encoding file bukan UTF-8 yang valid. Konten tidak diubah paksa; file asli tidak diimpor.",
    );
  }
  if (content.length > MAX_IMPORT_BYTES) {
    throw new ImportValidationError(
      `File terlalu besar (maksimum ${Math.round(MAX_IMPORT_BYTES / 1000)} KB). File asli tidak diubah dan tidak diimpor.`,
    );
  }

  const language = detectLanguage(safeName, content);
  const filenameLanguage = languageForFilename(safeName);
  const lower = safeName.toLowerCase();
  const isMarkdownExt = lower.endsWith(".md") || lower.endsWith(".markdown");
  const isPlainExt = lower.endsWith(".txt") || lower.endsWith(".log");
  const unsupportedFormat = filenameLanguage === null;

  if (workspace === "notepad" && isMarkdownExt) {
    return {
      title: safeName,
      format: "markdown",
      language: PLAINTEXT_LANGUAGE,
      content,
      originalFilename: safeName,
      unsupportedFormat: false,
      warnings: [],
    };
  }
  if (workspace === "notepad" && isPlainExt) {
    return {
      title: safeName,
      format: "plain-text",
      language: PLAINTEXT_LANGUAGE,
      content,
      originalFilename: safeName,
      unsupportedFormat: false,
      warnings: [],
    };
  }
  if (workspace === "notepad") {
    return {
      title: safeName,
      format: "code",
      language,
      content,
      originalFilename: safeName,
      unsupportedFormat,
      warnings: [
        unsupportedFormat
          ? `Format file tidak dikenal. Konten disimpan apa adanya sebagai file kode (${language}) dan dapat dibuka di Code Editor.`
          : `File diimpor sebagai file kode (${language}) agar konten asli tidak dikonversi. Buka di Code Editor.`,
      ],
    };
  }

  return {
    title: safeName,
    format: "code",
    language,
    content,
    originalFilename: safeName,
    unsupportedFormat,
    warnings: unsupportedFormat
      ? [
          `Format file tidak dikenal. Konten dipertahankan apa adanya sebagai teks (${language}) tanpa konversi.`,
        ]
      : [],
  };
}

export interface ExportArtifact {
  filename: string;
  mime: string;
  content: string;
  mode: "download" | "print";
}

export type ExportKind =
  | "md"
  | "html"
  | "txt"
  | "code"
  | "print-html"
  | "print-markdown"
  | "print-rich";

export function safeFilenamePart(title: string): string {
  const withoutControlChars = Array.from(title)
    .filter((character) => character.charCodeAt(0) >= 32)
    .join("");
  const cleaned = withoutControlChars
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+/, "")
    .slice(0, 180);
  return cleaned || "dokumen";
}

export interface ExportSource {
  title: string;
  format: WorkspaceDocument["format"];
  content: string;
  language: string;
  originalFilename?: string | null;
  unsupportedFormat?: boolean;
}

export function filenameForDocument(document: ExportSource): string {
  const base = safeFilenamePart(document.title);
  const lower = base.toLowerCase();
  if (document.format === "code") {
    if (document.unsupportedFormat && document.originalFilename) {
      return safeFilenamePart(document.originalFilename);
    }
    if (languageForFilename(base) || base.toLowerCase() === "dockerfile") return base;
    return `${base}${extensionForLanguage(document.language)}`;
  }
  if (document.format === "rich-text" && lower.endsWith(".html")) return base;
  return base;
}

export function buildExportArtifact(
  document: ExportSource,
  kind: ExportKind,
): ExportArtifact {
  const baseName = (() => {
    if (kind === "code") return filenameForDocument(document);
    const name = safeFilenamePart(document.title);
    if (kind === "md") return name.toLowerCase().endsWith(".md") ? name : `${name}.md`;
    if (kind === "html" || kind === "print-html" || kind === "print-markdown" || kind === "print-rich") {
      return name.toLowerCase().endsWith(".html") ? name : `${name}.html`;
    }
    return name.toLowerCase().endsWith(".txt") ? name : `${name}.txt`;
  })();

  switch (kind) {
    case "md":
      return {
        filename: baseName,
        mime: "text/markdown;charset=utf-8",
        content: document.content,
        mode: "download",
      };
    case "html":
      if (document.format === "rich-text") {
        return {
          filename: baseName,
          mime: "text/html;charset=utf-8",
          content: buildRichTextExportHtml(document.title, document.content),
          mode: "download",
        };
      }
      if (document.format === "markdown") {
        return {
          filename: baseName,
          mime: "text/html;charset=utf-8",
          content: buildMarkdownExportHtml(document.title, document.content),
          mode: "download",
        };
      }
      return {
        filename: baseName,
        mime: "text/plain;charset=utf-8",
        content: document.content,
        mode: "download",
      };
    case "txt":
      return {
        filename: baseName,
        mime: "text/plain;charset=utf-8",
        content:
          document.format === "rich-text"
            ? richTextToPlainText(document.content)
            : document.content,
        mode: "download",
      };
    case "code":
      return {
        filename: baseName,
        mime: "text/plain;charset=utf-8",
        content: document.content,
        mode: "download",
      };
    case "print-rich":
      return {
        filename: baseName,
        mime: "text/html;charset=utf-8",
        content: buildRichTextExportHtml(document.title, document.content),
        mode: "print",
      };
    case "print-markdown":
      return {
        filename: baseName,
        mime: "text/html;charset=utf-8",
        content: buildMarkdownExportHtml(document.title, document.content),
        mode: "print",
      };
    case "print-html":
      return {
        filename: baseName,
        mime: "text/html;charset=utf-8",
        content: buildMarkdownExportHtml(document.title, document.content),
        mode: "print",
      };
  }
}

export function exportKindsForFormat(
  format: WorkspaceDocument["format"],
): Array<{ kind: ExportKind; label: string }> {
  switch (format) {
    case "rich-text":
      return [
        { kind: "html", label: "HTML (.html)" },
        { kind: "txt", label: "Teks polos (.txt)" },
        { kind: "print-rich", label: "Cetak / Simpan sebagai PDF" },
      ];
    case "markdown":
      return [
        { kind: "md", label: "Markdown (.md)" },
        { kind: "html", label: "HTML (.html)" },
        { kind: "print-markdown", label: "Cetak / Simpan sebagai PDF" },
      ];
    case "plain-text":
      return [{ kind: "txt", label: "Teks polos (.txt)" }];
    case "code":
      return [{ kind: "code", label: "File kode (konten asli)" }];
  }
}

export function downloadExportArtifact(artifact: ExportArtifact): void {
  const blob = new Blob([artifact.content], { type: artifact.mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = artifact.filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Opens a script-free HTML document in a new window, isolates the opener, and triggers print/PDF.
 * The popup must be opened without the `noopener` feature flag because browsers return null for
 * that flag even when the window opens; opener isolation is applied immediately on the handle.
 */
export function printExportArtifact(artifact: ExportArtifact): boolean {
  const popup = window.open("", "_blank");
  if (!popup) return false;
  popup.opener = null;
  popup.document.open();
  popup.document.write(artifact.content);
  popup.document.close();
  popup.focus();
  window.setTimeout(() => popup.print(), 50);
  return true;
}

export function notepadFormatLabel(format: WorkspaceDocument["format"]): string {
  switch (format) {
    case "rich-text":
      return "Rich Text";
    case "markdown":
      return "Markdown";
    case "plain-text":
      return "Plain Text";
    case "code":
      return "Code";
  }
}

export function isNotepadFormat(format: WorkspaceDocument["format"]): format is NotepadFormat {
  return format === "rich-text" || format === "markdown" || format === "plain-text";
}
