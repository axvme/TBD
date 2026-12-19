import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "../../components/ui/button";
import type { SearchOptions } from "./search.js";

export interface FindReplaceApi {
  configure(query: string, replacement: string, options: SearchOptions): {
    matchCount?: number;
    error?: string | null;
  };
  findNext(): boolean;
  findPrevious(): boolean;
  replaceNext(replacement: string): { replaced: boolean; error?: string | null };
  replaceAll(replacement: string): { count: number; error?: string | null };
}

export interface FindReplaceBarProps {
  open: boolean;
  onClose: () => void;
  api: FindReplaceApi;
  initialQuery?: string;
}

export function FindReplaceBar({ open, onClose, api, initialQuery = "" }: FindReplaceBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [replacement, setReplacement] = useState("");
  const [regexp, setRegexp] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [message, setMessage] = useState("");
  const [matchCount, setMatchCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const apiRef = useRef(api);
  apiRef.current = api;

  const refresh = (nextQuery = query, nextReplacement = replacement) => {
    const result = apiRef.current.configure(nextQuery, nextReplacement, {
      regexp,
      caseSensitive,
    });
    setMatchCount(result.matchCount ?? 0);
    setError(result.error ?? null);
    return result;
  };

  useEffect(() => {
    if (!open) return;
    setMessage("");
    inputRef.current?.focus();
    inputRef.current?.select();
    // Refresh with the current query when the bar reopens.
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, replacement, regexp, caseSensitive, open]);

  if (!open) return null;

  const handleNext = () => {
    const result = refresh();
    if (result.error) return;
    if (!query) {
      setMessage("Masukkan teks yang dicari.");
      return;
    }
    const found = apiRef.current.findNext();
    setMessage(found ? "Kecocokan dipilih." : "Tidak ada kecocokan.");
  };

  const handlePrevious = () => {
    const result = refresh();
    if (result.error) return;
    if (!query) {
      setMessage("Masukkan teks yang dicari.");
      return;
    }
    const found = apiRef.current.findPrevious();
    setMessage(found ? "Kecocokan dipilih." : "Tidak ada kecocokan.");
  };

  const handleReplaceNext = () => {
    if (!query) {
      setMessage("Masukkan teks yang dicari.");
      return;
    }
    const result = refresh();
    if (result.error) return;
    const outcome = apiRef.current.replaceNext(replacement);
    if (outcome.error) {
      setError(outcome.error);
      return;
    }
    refresh();
    setMessage(outcome.replaced ? "Satu kecocokan diganti." : "Tidak ada kecocokan untuk diganti.");
  };

  const handleReplaceAll = () => {
    if (!query) {
      setMessage("Masukkan teks yang dicari.");
      return;
    }
    const result = refresh();
    if (result.error) return;
    const outcome = apiRef.current.replaceAll(replacement);
    if (outcome.error) {
      setError(outcome.error);
      return;
    }
    refresh();
    setMessage(
      outcome.count > 0
        ? `${outcome.count} kecocokan diganti.`
        : "Tidak ada kecocokan untuk diganti.",
    );
  };

  return (
    <section
      aria-label="Cari dan ganti"
      className="border-b border-line bg-app px-3 py-3 sm:px-4"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-[10rem] flex-1 space-y-1">
            <label htmlFor="editor-find-query" className="block text-xs font-medium text-primary">
              Cari
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
              />
              <input
                ref={inputRef}
                id="editor-find-query"
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-h-10 w-full rounded-control border border-line bg-surface pl-8 pr-3 text-sm text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                placeholder="Teks atau pola"
                autoComplete="off"
              />
            </div>
          </div>
          <div className="min-w-[10rem] flex-1 space-y-1">
            <label htmlFor="editor-replace-value" className="block text-xs font-medium text-primary">
              Ganti dengan
            </label>
            <input
              id="editor-replace-value"
              type="text"
              value={replacement}
              onChange={(event) => setReplacement(event.target.value)}
              className="min-h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              placeholder="Teks pengganti"
              autoComplete="off"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 pb-1 text-xs text-primary">
            <label className="flex min-h-10 cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(event) => setCaseSensitive(event.target.checked)}
                className="h-4 w-4"
              />
              Case sensitive
            </label>
            <label className="flex min-h-10 cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={regexp}
                onChange={(event) => setRegexp(event.target.checked)}
                className="h-4 w-4"
              />
              Regex
            </label>
          </div>
          <Button variant="ghost" size="icon" aria-label="Tutup pencarian" onClick={onClose}>
            <X aria-hidden="true" className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handlePrevious}>
            Sebelumnya
          </Button>
          <Button variant="secondary" size="sm" onClick={handleNext}>
            Berikutnya
          </Button>
          <Button variant="secondary" size="sm" onClick={handleReplaceNext}>
            Ganti
          </Button>
          <Button variant="secondary" size="sm" onClick={handleReplaceAll}>
            Ganti semua
          </Button>
          <p role="status" aria-live="polite" className="text-xs text-secondary">
            {error
              ? error
              : query
                ? `${matchCount} kecocokan${message ? ` · ${message}` : ""}`
                : message}
          </p>
        </div>
      </div>
    </section>
  );
}
