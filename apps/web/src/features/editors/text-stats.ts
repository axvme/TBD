export interface TextStats {
  words: number;
  characters: number;
  readingMinutes: number;
}

/** Counts words/characters (Unicode code points) and reading time at 200 wpm. */
export function countTextStats(text: string): TextStats {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/u).filter(Boolean).length : 0;
  const characters = Array.from(text).length;
  const readingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));
  return { words, characters, readingMinutes };
}

export type LineEnding = "lf" | "crlf" | "cr" | "none";

export function detectLineEnding(text: string): LineEnding {
  const crlf = (text.match(/\r\n/g) ?? []).length;
  const cr = (text.match(/\r(?!\n)/g) ?? []).length;
  const lf = (text.match(/(?<!\r)\n/g) ?? []).length;
  if (crlf >= cr && crlf >= lf && crlf > 0) return "crlf";
  if (cr > 0 && cr >= lf) return "cr";
  if (lf > 0) return "lf";
  return "none";
}

export function lineEndingLabel(text: string): string {
  switch (detectLineEnding(text)) {
    case "crlf":
      return "CRLF";
    case "cr":
      return "CR";
    case "lf":
      return "LF";
    case "none":
      return "—";
  }
}

export function lineEndingDisplayName(ending: LineEnding): string {
  switch (ending) {
    case "crlf":
      return "CRLF (\\r\\n)";
    case "cr":
      return "CR (\\r)";
    case "lf":
      return "LF (\\n)";
    case "none":
      return "Tidak ada baris";
  }
}

/** Normalises none of the stored line endings; this only reports their style. */
export function countLines(text: string): number {
  if (!text) return 1;
  return text.split(/\r\n|\r|\n/).length;
}

/**
 * CodeMirror stores documents with LF internally. These helpers convert only in
 * memory and restore the document's original line-ending style on every edit so
 * imported CRLF/CR files are never silently rewritten as LF.
 */
export function toLf(text: string): string {
  return text.includes("\r") ? text.replace(/\r\n?/g, "\n") : text;
}

export function applyLineEnding(text: string, reference: string): string {
  const normalized = toLf(text);
  if (reference.includes("\r\n")) return normalized.replace(/\n/g, "\r\n");
  if (reference.includes("\r")) return normalized.replace(/\n/g, "\r");
  return normalized;
}
