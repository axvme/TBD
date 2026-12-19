import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileCode2, FileText, RotateCcw, Search, Star, Trash2 } from "lucide-react";
import type { WorkspaceDocument } from "@tbd/contracts";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent } from "../../components/ui/dialog";
import { queryKeys } from "../../lib/query-keys";
import { formatLocalTime, ownerScopeForUser } from "../../lib/scope";
import { useAppServices } from "../../services/context";
import { useAuthStore } from "../../stores/auth-store";
import { useShellStore } from "../../stores/shell-store";
import { getLanguageLabel } from "../editors/languages.js";
import { isNotepadFormat, notepadFormatLabel } from "../editors/import-export.js";

function useWorkspaceScope() {
  const authStatus = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  return ownerScopeForUser(authStatus === "account" ? user : null);
}

function documentTarget(document: WorkspaceDocument): { to: "/notepad" | "/code-editor"; doc: string } {
  return isNotepadFormat(document.format)
    ? { to: "/notepad", doc: document.id }
    : { to: "/code-editor", doc: document.id };
}

function formatBadge(document: WorkspaceDocument): string {
  return document.format === "code"
    ? `Code · ${getLanguageLabel(document.language)}`
    : notepadFormatLabel(document.format);
}

function DocumentRowActions({ document }: { document: WorkspaceDocument }) {
  const { repository, logger } = useAppServices();
  const queryClient = useQueryClient();
  const scope = useWorkspaceScope();
  const setLocalSaveStatus = useShellStore((state) => state.setLocalSaveStatus);
  const [busy, setBusy] = useState(false);

  const toggleFavorite = async () => {
    setBusy(true);
    setLocalSaveStatus("saving");
    try {
      await repository.updateDocument(scope, document.id, {
        favorite: !document.favorite,
        baseVersion: document.version,
      });
      setLocalSaveStatus("saved");
      await queryClient.invalidateQueries({ queryKey: queryKeys.documents(scope) });
    } catch (error) {
      setLocalSaveStatus("error");
      logger.error("document.favorite_failed", { error });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={busy}
      aria-label={document.favorite ? `Hapus ${document.title} dari favorit` : `Tandai ${document.title} favorit`}
      aria-pressed={document.favorite}
      title={document.favorite ? "Hapus dari favorit" : "Tandai favorit"}
      onClick={() => void toggleFavorite()}
    >
      <Star
        aria-hidden="true"
        className={document.favorite ? "h-5 w-5 fill-warning text-warning" : "h-5 w-5"}
      />
    </Button>
  );
}

function DocumentList({
  documents,
  emptyMessage,
  showOpenLabel = true,
}: {
  documents: WorkspaceDocument[];
  emptyMessage: string;
  showOpenLabel?: boolean;
}) {
  if (documents.length === 0) {
    return <p className="text-sm text-secondary">{emptyMessage}</p>;
  }
  return (
    <ul className="space-y-2">
      {documents.map((document) => {
        const target = documentTarget(document);
        return (
          <li
            key={document.id}
            className="flex flex-wrap items-center gap-3 rounded-control border border-line bg-app px-3 py-2.5"
          >
            {document.format === "code" ? (
              <FileCode2 aria-hidden="true" className="h-4 w-4 shrink-0 text-secondary" />
            ) : (
              <FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-secondary" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-primary">
                <Link
                  to={target.to}
                  search={{ doc: target.doc }}
                  className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {document.title}
                </Link>
              </p>
              <p className="mt-0.5 text-xs text-secondary">
                {formatBadge(document)} · Diperbarui {formatLocalTime(document.updatedAt)}
                {document.lastOpenedAt
                  ? ` · Terakhir dibuka ${formatLocalTime(document.lastOpenedAt)}`
                  : ""}
                {document.unsupportedFormat ? " · format tidak dikenal (konten dipertahankan)" : ""}
              </p>
            </div>
            <DocumentRowActions document={document} />
            {showOpenLabel ? (
              <Link
                to={target.to}
                search={{ doc: target.doc }}
                className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-3 text-sm font-medium text-primary hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Buka
              </Link>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function FilesPage() {
  const { repository, logger } = useAppServices();
  const queryClient = useQueryClient();
  const scope = useWorkspaceScope();
  const [filter, setFilter] = useState("");
  const [formatFilter, setFormatFilter] = useState<"all" | "notepad" | "code">("all");
  const [deleteTarget, setDeleteTarget] = useState<WorkspaceDocument | null>(null);
  const [busy, setBusy] = useState(false);

  const documentsQuery = useQuery({
    queryKey: queryKeys.documents(scope),
    queryFn: () => repository.listDocuments(scope),
  });
  const trashedQuery = useQuery({
    queryKey: [...queryKeys.documents(scope), "trash"],
    queryFn: () => repository.listTrashedDocuments(scope),
  });

  const documents = useMemo(() => {
    const all = documentsQuery.data ?? [];
    const needle = filter.trim().toLowerCase();
    return all.filter((document) => {
      const formatMatch =
        formatFilter === "all"
          ? true
          : formatFilter === "notepad"
            ? isNotepadFormat(document.format)
            : document.format === "code";
      return formatMatch && (!needle || document.title.toLowerCase().includes(needle));
    });
  }, [documentsQuery.data, filter, formatFilter]);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.documents(scope) });
  };

  const handleRestore = async (document: WorkspaceDocument) => {
    setBusy(true);
    try {
      await repository.restoreDocument(scope, document.id, document.version);
      await refresh();
    } catch (error) {
      logger.error("document.restore_failed", { error });
    } finally {
      setBusy(false);
    }
  };

  const handlePermanentDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await repository.permanentlyDeleteDocument(scope, deleteTarget.id);
      setDeleteTarget(null);
      await refresh();
    } catch (error) {
      logger.error("document.permanent_delete_failed", { error });
    } finally {
      setBusy(false);
    }
  };

  const trashed = trashedQuery.data ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="space-y-2">
        <p className="text-sm font-medium text-accent">File</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">File lokal</h1>
        <p className="max-w-3xl text-sm text-secondary">
          Semua catatan Notepad dan file kode yang tersimpan di perangkat ini. Buka file di
          editornya, kelola favorit, atau pulihkan dari Sampah lokal. Penyimpanan eksternal dan
          cloud belum tersedia.
        </p>
      </section>

      <section className="space-y-4 rounded-panel border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[12rem] flex-1 space-y-1">
            <label htmlFor="files-search" className="block text-xs font-medium text-primary">
              Cari file lokal
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
              />
              <input
                id="files-search"
                type="search"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder="Nama file atau catatan"
                className="min-h-10 w-full rounded-control border border-line bg-surface pl-8 pr-3 text-sm text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor="files-format" className="block text-xs font-medium text-primary">
              Filter format
            </label>
            <select
              id="files-format"
              value={formatFilter}
              onChange={(event) => setFormatFilter(event.target.value as typeof formatFilter)}
              className="min-h-10 rounded-control border border-line bg-surface px-3 text-sm text-primary"
            >
              <option value="all">Semua format</option>
              <option value="notepad">Notepad</option>
              <option value="code">Code Editor</option>
            </select>
          </div>
        </div>

        {documentsQuery.isPending ? (
          <p className="text-sm text-secondary">Memuat file lokal…</p>
        ) : documentsQuery.isError ? (
          <p role="alert" className="text-sm text-danger">
            Gagal membaca file lokal. Data tidak dihapus.
          </p>
        ) : (
          <DocumentList
            documents={documents}
            emptyMessage={
              filter || formatFilter !== "all"
                ? "Tidak ada file yang cocok dengan filter."
                : "Belum ada file lokal. Buat catatan di Notepad atau file kode di Code Editor."
            }
          />
        )}
      </section>

      <section className="space-y-4 rounded-panel border border-line bg-surface p-4 sm:p-5">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Trash2 aria-hidden="true" className="h-4 w-4 text-secondary" />
            Sampah lokal
          </h2>
          <p className="text-sm text-secondary">
            Dokumen yang dihapus dari editor tetap dapat dipulihkan di sini. Hapus permanen hanya
            dilakukan setelah konfirmasi dan tidak dapat dibatalkan.
          </p>
        </div>
        {trashedQuery.isPending ? (
          <p className="text-sm text-secondary">Memuat sampah lokal…</p>
        ) : trashed.length === 0 ? (
          <p className="text-sm text-secondary">Sampah lokal kosong.</p>
        ) : (
          <ul className="space-y-2">
            {trashed.map((document) => (
              <li
                key={document.id}
                className="flex flex-wrap items-center gap-3 rounded-control border border-line bg-app px-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-primary">{document.title}</p>
                  <p className="mt-0.5 text-xs text-secondary">
                    {formatBadge(document)} · Dihapus {document.deletedAt ? formatLocalTime(document.deletedAt) : "—"}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  onClick={() => void handleRestore(document)}
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                  Pulihkan
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={busy}
                  onClick={() => setDeleteTarget(document)}
                >
                  Hapus permanen
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={deleteTarget !== null} onOpenChange={(open) => !busy && !open && setDeleteTarget(null)}>
        <DialogContent
          title="Hapus permanen dokumen"
          description="Tindakan ini menghapus dokumen dari perangkat ini dan tidak dapat dibatalkan."
        >
          {deleteTarget ? (
            <p className="text-sm text-primary">
              Hapus permanen <span className="font-semibold">{deleteTarget.title}</span>?
            </p>
          ) : null}
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" disabled={busy} onClick={() => setDeleteTarget(null)}>
              Batal
            </Button>
            <Button variant="danger" disabled={busy} onClick={() => void handlePermanentDelete()}>
              {busy ? "Menghapus…" : "Hapus permanen"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function FavoritesPage() {
  const { repository } = useAppServices();
  const scope = useWorkspaceScope();
  const documentsQuery = useQuery({
    queryKey: queryKeys.documents(scope),
    queryFn: () => repository.listDocuments(scope),
  });
  const favorites = (documentsQuery.data ?? []).filter((document) => document.favorite);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="space-y-2">
        <p className="text-sm font-medium text-accent">Favorit</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Favorit</h1>
        <p className="max-w-3xl text-sm text-secondary">
          Dokumen dan file kode yang Anda tandai favorit di perangkat ini.
        </p>
      </section>
      <section className="rounded-panel border border-line bg-surface p-4 sm:p-5">
        {documentsQuery.isPending ? (
          <p className="text-sm text-secondary">Memuat favorit lokal…</p>
        ) : (
          <DocumentList
            documents={favorites}
            emptyMessage="Belum ada favorit. Buka dokumen lalu tekan tombol bintang di header editor."
          />
        )}
      </section>
    </div>
  );
}

export function RecentPage() {
  const { repository } = useAppServices();
  const scope = useWorkspaceScope();
  const documentsQuery = useQuery({
    queryKey: queryKeys.documents(scope),
    queryFn: () => repository.listDocuments(scope),
  });
  const recent = useMemo(() => {
    return [...(documentsQuery.data ?? [])]
      .sort((a, b) =>
        (b.lastOpenedAt ?? b.updatedAt).localeCompare(a.lastOpenedAt ?? a.updatedAt),
      )
      .slice(0, 20);
  }, [documentsQuery.data]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="space-y-2">
        <p className="text-sm font-medium text-accent">Terbaru</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Item terbaru</h1>
        <p className="max-w-3xl text-sm text-secondary">
          Dokumen dan file yang terakhir dibuka atau diubah di perangkat ini.
        </p>
      </section>
      <section className="rounded-panel border border-line bg-surface p-4 sm:p-5">
        {documentsQuery.isPending ? (
          <p className="text-sm text-secondary">Memuat riwayat lokal…</p>
        ) : (
          <DocumentList
            documents={recent}
            emptyMessage="Belum ada dokumen. Buat catatan di Notepad atau file kode di Code Editor."
          />
        )}
      </section>
    </div>
  );
}
