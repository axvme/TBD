import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, FileText, FolderKanban, ShieldAlert } from "lucide-react";
import type { DocumentFormat } from "@tbd/contracts";
import { Button } from "../../components/ui/button";
import { Field, Select, TextArea, TextInput } from "../../components/ui/field";
import { queryKeys } from "../../lib/query-keys";
import { formatLocalTime, ownerScopeForUser } from "../../lib/scope";
import { useAppServices } from "../../services/context";
import { useAuthStore } from "../../stores/auth-store";
import { useShellStore } from "../../stores/shell-store";

const FORMAT_LABELS: Record<DocumentFormat, string> = {
  "rich-text": "Rich Text",
  markdown: "Markdown",
  "plain-text": "Plain Text",
  code: "Code",
};

const STAGE_02_STATUS = [
  "Notepad (Rich Text, Markdown, Plain Text): aktif lokal",
  "Code Editor (CodeMirror 6): aktif lokal, tanpa LSP/eksekusi kode",
  "Penyimpanan lokal IndexedDB + autosave: aktif",
  "Akun & sesi lokal: tersedia saat API lokal berjalan",
  "Google Sign-In: belum dikonfigurasi",
  "Email delivery: belum dikonfigurasi",
  "E2EE: belum aktif (Stage 03)",
  "Sinkronisasi cloud: belum tersedia",
  "Kolaborasi: belum tersedia",
  "Penyimpanan eksternal: belum tersedia",
  "AI Workspace: belum tersedia",
];

export function HomePage() {
  const { repository, logger } = useAppServices();
  const queryClient = useQueryClient();
  const authStatus = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const setLocalSaveStatus = useShellStore((state) => state.setLocalSaveStatus);
  const scope = ownerScopeForUser(authStatus === "account" ? user : null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [format, setFormat] = useState<DocumentFormat>("plain-text");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const documentsQuery = useQuery({
    queryKey: queryKeys.documents(scope),
    queryFn: () => repository.listDocuments(scope),
  });

  const projectsQuery = useQuery({
    queryKey: queryKeys.projects(scope),
    queryFn: () => repository.listProjects(scope),
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!title.trim()) {
      setFormError("Judul catatan wajib diisi.");
      return;
    }
    setSubmitting(true);
    setLocalSaveStatus("saving");
    try {
      const created = await repository.createDocument(scope, { title, content, format });
      setLocalSaveStatus("saved");
      logger.info("local.document.created", {
        documentId: created.id,
        format: created.format,
        scopeType: scope === "guest" ? "guest" : "account",
      });
      setTitle("");
      setContent("");
      await queryClient.invalidateQueries({ queryKey: queryKeys.documents(scope) });
    } catch (error) {
      setLocalSaveStatus("error");
      setFormError("Gagal menyimpan draf lokal. Data lokal tidak dihapus.");
      logger.error("local.document.create_failed", { error });
    } finally {
      setSubmitting(false);
    }
  };

  const documents = documentsQuery.data ?? [];
  const projects = projectsQuery.data ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="space-y-2">
        <p className="text-sm font-medium text-accent">Stage 02 — Notepad &amp; Code Editor lokal</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Ruang kerja lokal</h1>
        <p className="max-w-2xl text-sm text-secondary">
          Tulis dan simpan catatan serta file kode di perangkat ini tanpa akun. Semua data
          workspace tetap lokal; belum ada konten yang dikirim ke server, penyimpanan cloud, atau
          penyedia AI.
        </p>
        <p
          role="status"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-primary"
        >
          {authStatus === "account" && user
            ? `Masuk sebagai ${user.displayName} (${user.email})`
            : "Mode Tamu (lokal) — tanpa akun"}
        </p>
      </section>

      <section
        aria-labelledby="stage-status-heading"
        className="rounded-panel border border-line bg-surface p-4 sm:p-5"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
          <div className="min-w-0 space-y-2">
            <h2 id="stage-status-heading" className="text-base font-semibold">
              Status ketersediaan fitur
            </h2>
            <p className="text-sm text-secondary">
              Status di bawah ini berasal dari kondisi implementasi aktual. Fitur yang belum
              tersedia tidak ditampilkan sebagai aktif.
            </p>
            <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
              {STAGE_02_STATUS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section
          aria-labelledby="create-draft-heading"
          className="rounded-panel border border-line bg-surface p-4 sm:p-5"
        >
          <div className="mb-4 space-y-1">
            <h2 id="create-draft-heading" className="text-base font-semibold">
              Buat draf lokal
            </h2>
            <p className="text-sm text-secondary">
              Draf disimpan di IndexedDB perangkat ini. Untuk editor lengkap, buka Notepad atau
              Code Editor; draf di sini dapat dibuka dari daftar dokumen lokal.
            </p>
          </div>
          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <Field id="draft-title" label="Judul catatan">
              <TextInput
                id="draft-title"
                name="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Contoh: Rencana tulisan"
                maxLength={200}
                autoComplete="off"
                aria-required="true"
              />
            </Field>
            <Field id="draft-format" label="Format">
              <Select
                id="draft-format"
                name="format"
                value={format}
                onChange={(event) => setFormat(event.target.value as DocumentFormat)}
              >
                <option value="plain-text">Plain Text</option>
                <option value="markdown">Markdown</option>
                <option value="rich-text">Rich Text</option>
              </Select>
            </Field>
            <Field
              id="draft-content"
              label="Isi catatan"
              hint="Isi catatan tetap di perangkat ini dan tidak dicatat ke log."
            >
              <TextArea
                id="draft-content"
                name="content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Tulis catatan lokal di sini…"
              />
            </Field>
            {formError ? (
              <p role="alert" className="flex items-start gap-2 text-sm text-danger">
                <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                {formError}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Menyimpan…" : "Simpan draf lokal"}
              </Button>
              {authStatus === "guest" ? (
                <Link
                  to="/settings"
                  className="text-sm text-accent underline-offset-4 hover:underline"
                >
                  Masuk atau daftar di Pengaturan
                </Link>
              ) : null}
            </div>
          </form>
        </section>

        <div className="space-y-6">
          <section
            aria-labelledby="recent-documents-heading"
            className="rounded-panel border border-line bg-surface p-4 sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 id="recent-documents-heading" className="text-base font-semibold">
                Dokumen lokal terbaru
              </h2>
              <FileText aria-hidden="true" className="h-4 w-4 text-secondary" />
            </div>
            {documentsQuery.isPending ? (
              <p className="text-sm text-secondary">Memuat dokumen lokal…</p>
            ) : documentsQuery.isError ? (
              <p role="alert" className="text-sm text-danger">
                Gagal membaca penyimpanan lokal. Data tidak dihapus.
              </p>
            ) : documents.length === 0 ? (
              <p className="text-sm text-secondary">
                Belum ada dokumen lokal. Buat draf pertama Anda di formulir sebelah.
              </p>
            ) : (
              <ul className="space-y-2">
                {documents.slice(0, 8).map((document) => (
                  <li
                    key={document.id}
                    className="rounded-control border border-line bg-app px-3 py-2"
                  >
                    <p className="truncate text-sm font-medium text-primary">
                      <Link
                        to={document.format === "code" ? "/code-editor" : "/notepad"}
                        search={{ doc: document.id }}
                        className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {document.title}
                      </Link>
                    </p>
                    <p className="mt-0.5 text-xs text-secondary">
                      {FORMAT_LABELS[document.format]} · {formatLocalTime(document.updatedAt)}
                    </p>
                    {document.content ? (
                      <p className="mt-1 line-clamp-2 break-words text-xs text-secondary">
                        {document.content.slice(0, 120)}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            aria-labelledby="projects-summary-heading"
            className="rounded-panel border border-line bg-surface p-4 sm:p-5"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 id="projects-summary-heading" className="text-base font-semibold">
                Proyek lokal
              </h2>
              <FolderKanban aria-hidden="true" className="h-4 w-4 text-secondary" />
            </div>
            {projectsQuery.isPending ? (
              <p className="text-sm text-secondary">Memuat proyek lokal…</p>
            ) : projectsQuery.isError ? (
              <p role="alert" className="text-sm text-danger">
                Gagal membaca proyek lokal.
              </p>
            ) : (
              <p className="text-sm text-secondary">
                {projects.length === 0
                  ? "Belum ada proyek lokal."
                  : `${projects.length} proyek tersimpan lokal.`}{" "}
                <Link to="/projects" className="text-accent underline-offset-4 hover:underline">
                  Kelola proyek
                </Link>
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
