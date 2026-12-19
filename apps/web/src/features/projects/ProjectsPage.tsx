import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, FolderKanban } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Field, TextInput } from "../../components/ui/field";
import { queryKeys } from "../../lib/query-keys";
import { formatLocalTime, ownerScopeForUser } from "../../lib/scope";
import { useAppServices } from "../../services/context";
import { useAuthStore } from "../../stores/auth-store";
import { useShellStore } from "../../stores/shell-store";

export function ProjectsPage() {
  const { repository, logger } = useAppServices();
  const queryClient = useQueryClient();
  const authStatus = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const setLocalSaveStatus = useShellStore((state) => state.setLocalSaveStatus);
  const scope = ownerScopeForUser(authStatus === "account" ? user : null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const projectsQuery = useQuery({
    queryKey: queryKeys.projects(scope),
    queryFn: () => repository.listProjects(scope),
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!name.trim()) {
      setFormError("Nama proyek wajib diisi.");
      return;
    }
    setSubmitting(true);
    setLocalSaveStatus("saving");
    try {
      const project = await repository.createProject(scope, { name, description });
      setLocalSaveStatus("saved");
      logger.info("local.project.created", {
        projectId: project.id,
        scopeType: scope === "guest" ? "guest" : "account",
      });
      setName("");
      setDescription("");
      await queryClient.invalidateQueries({ queryKey: queryKeys.projects(scope) });
    } catch (error) {
      setLocalSaveStatus("error");
      setFormError("Gagal menyimpan proyek lokal. Data lokal tidak dihapus.");
      logger.error("local.project.create_failed", { error });
    } finally {
      setSubmitting(false);
    }
  };

  const projects = projectsQuery.data ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="space-y-2">
        <p className="text-sm font-medium text-accent">Proyek</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Proyek lokal</h1>
        <p className="max-w-2xl text-sm text-secondary">
          Kelola nama proyek yang tersimpan di perangkat ini. Catatan dan file kode lokal dapat
          dikaitkan ke proyek melalui menu Aksi dokumen di editor.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="rounded-panel border border-line bg-surface p-4 sm:p-5">
          <h2 className="mb-4 text-base font-semibold">Buat proyek lokal</h2>
          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <Field id="project-name" label="Nama proyek">
              <TextInput
                id="project-name"
                name="projectName"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Contoh: Proyek Tulisan"
                maxLength={120}
                autoComplete="off"
                aria-required="true"
              />
            </Field>
            <Field id="project-description" label="Deskripsi (opsional)">
              <TextInput
                id="project-description"
                name="projectDescription"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Keterangan singkat"
                maxLength={1000}
                autoComplete="off"
              />
            </Field>
            {formError ? (
              <p role="alert" className="flex items-start gap-2 text-sm text-danger">
                <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                {formError}
              </p>
            ) : null}
            <Button type="submit" disabled={submitting}>
              {submitting ? "Menyimpan…" : "Buat proyek lokal"}
            </Button>
          </form>
        </section>

        <section className="rounded-panel border border-line bg-surface p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Daftar proyek</h2>
            <FolderKanban aria-hidden="true" className="h-4 w-4 text-secondary" />
          </div>
          {projectsQuery.isPending ? (
            <p className="text-sm text-secondary">Memuat proyek lokal…</p>
          ) : projectsQuery.isError ? (
            <p role="alert" className="text-sm text-danger">
              Gagal membaca proyek lokal.
            </p>
          ) : projects.length === 0 ? (
            <p className="text-sm text-secondary">Belum ada proyek lokal.</p>
          ) : (
            <ul className="space-y-2">
              {projects.map((project) => (
                <li key={project.id} className="rounded-control border border-line bg-app px-3 py-2">
                  <p className="text-sm font-medium text-primary">{project.name}</p>
                  {project.description ? (
                    <p className="mt-0.5 text-xs text-secondary">{project.description}</p>
                  ) : null}
                  <p className="mt-1 text-xs text-secondary">
                    Diperbarui {formatLocalTime(project.updatedAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
