import { useEffect, useState } from "react";
import { AppError } from "@tbd/contracts";
import {
  migrateGuestData,
  planGuestMigration,
  type ConflictResolution,
  type GuestMigrationPlan,
  type GuestMigrationResult,
  type MigrationConflict,
} from "@tbd/local-db";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent } from "../../components/ui/dialog";
import { useAppServices } from "../../services/context";

const REASON_LABELS: Record<MigrationConflict["reason"], string> = {
  "same-id": "ID sama",
  "duplicate-name": "Nama proyek sama",
  "duplicate-title": "Judul dokumen sama",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} byte`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export interface MigrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetUserId: string;
  onMigrated: (result: GuestMigrationResult) => void;
}

export function MigrationDialog({
  open,
  onOpenChange,
  targetUserId,
  onMigrated,
}: MigrationDialogProps) {
  const { db, logger } = useAppServices();
  const [plan, setPlan] = useState<GuestMigrationPlan | null>(null);
  const [resolutions, setResolutions] = useState<Record<string, ConflictResolution>>({});
  const [overwriteAck, setOverwriteAck] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GuestMigrationResult | null>(null);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    setPlan(null);
    setResolutions({});
    setOverwriteAck(false);
    setError(null);
    setResult(null);
    setLoading(true);
    planGuestMigration(db, { targetUserId })
      .then((nextPlan) => {
        if (cancelled) return;
        setPlan(nextPlan);
        const defaults: Record<string, ConflictResolution> = {};
        for (const conflict of nextPlan.conflicts) defaults[conflict.key] = "keep-both";
        setResolutions(defaults);
      })
      .catch((loadError: unknown) => {
        if (cancelled) return;
        setError("Gagal membaca rencana migrasi. Tidak ada data yang diubah.");
        logger.error("migration.plan_failed", { error: loadError });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, targetUserId, db, logger]);

  const requiresOverwriteAck =
    plan?.conflicts.some((conflict) => resolutions[conflict.key] === "overwrite-target") ?? false;
  const capacityExceeded = plan?.status === "capacity-exceeded";
  const canConfirm =
    !loading && !submitting && Boolean(plan) && !capacityExceeded && (!requiresOverwriteAck || overwriteAck);

  const handleConfirm = async () => {
    if (!plan || !canConfirm) return;
    setSubmitting(true);
    setError(null);
    try {
      const next = await migrateGuestData(db, {
        targetUserId,
        confirmed: true,
        resolutions: plan.conflicts.length > 0 ? resolutions : undefined,
      });
      if (next.status === "migrated") {
        setResult(next);
        onMigrated(next);
      } else if (next.status === "capacity-exceeded") {
        setError("Kapasitas akun tidak cukup. Tidak ada data yang diubah.");
      } else if (next.status === "conflicts") {
        setError("Masih ada konflik yang belum diputuskan. Tinjau ulang pilihan Anda.");
      } else {
        setError("Konfirmasi diperlukan sebelum migrasi.");
      }
    } catch (migrationError) {
      const message =
        migrationError instanceof AppError
          ? migrationError.message
          : "Migrasi gagal. Data lokal tetap aman.";
      setError(message);
      logger.error("migration.failed", { error: migrationError });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={result ? "Migrasi selesai" : "Migrasi data tamu ke akun"}
        description={
          result
            ? "Salinan data tamu sudah tersimpan pada cakupan akun ini."
            : "Tinjau data dan konflik sebelum menyalin data tamu ke akun ini."
        }
      >
        {loading ? <p className="text-sm text-secondary">Menyusun rencana migrasi…</p> : null}

        {!loading && plan && !result ? (
          <div className="space-y-4">
            <div className="rounded-control border border-line bg-surface p-3 text-sm">
              <p>
                Data tamu di perangkat ini: <strong>{plan.guest.documentCount} dokumen</strong> dan{" "}
                <strong>{plan.guest.projectCount} proyek</strong> ({formatBytes(plan.guest.totalBytes)}).
              </p>
              <p className="mt-1 text-xs text-secondary">
                Data tamu asli tetap disimpan di perangkat ini setelah migrasi. Tidak ada data yang
                dihapus otomatis.
              </p>
            </div>

            {capacityExceeded ? (
              <p role="alert" className="rounded-control border border-danger p-3 text-sm text-danger">
                Kapasitas akun tidak cukup untuk data tamu ini. Tidak ada data yang diubah.
              </p>
            ) : null}

            {plan.conflicts.length > 0 ? (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">
                  Konflik terdeteksi ({plan.conflicts.length})
                </h3>
                <p className="text-xs text-secondary">
                  Data akun tidak ditimpa tanpa pilihan eksplisit Anda. Pilih tindakan untuk setiap
                  konflik.
                </p>
                {plan.conflicts.map((conflict) => (
                  <div
                    key={conflict.key}
                    className="space-y-2 rounded-control border border-line bg-surface p-3"
                  >
                    <label
                      htmlFor={`migration-${conflict.key}`}
                      className="block text-sm font-medium text-primary"
                    >
                      {conflict.entityType === "project" ? "Proyek" : "Dokumen"} tamu "
                      {conflict.sourceLabel}" bertabrakan dengan "{conflict.targetLabel}" (
                      {REASON_LABELS[conflict.reason]})
                    </label>
                    <select
                      id={`migration-${conflict.key}`}
                      className="min-h-10 w-full rounded-control border border-line bg-elevated px-3 py-2 text-sm text-primary"
                      value={resolutions[conflict.key] ?? "keep-both"}
                      onChange={(event) => {
                        const value = event.target.value as ConflictResolution;
                        setResolutions((current) => ({ ...current, [conflict.key]: value }));
                      }}
                    >
                      <option value="keep-both">Simpan kedua salinan (data akun tidak diubah)</option>
                      <option value="skip">Lewati data tamu ini</option>
                      <option value="overwrite-target">Timpa data akun yang bertabrakan</option>
                    </select>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-secondary">Tidak ada konflik yang terdeteksi.</p>
            )}

            {requiresOverwriteAck ? (
              <div className="space-y-2 rounded-control border border-warning p-3">
                <p role="alert" className="text-sm text-warning">
                  Pilihan "Timpa data akun" akan mengganti isi data akun yang bertabrakan. Tindakan
                  ini hanya dilakukan setelah Anda mencentang konfirmasi di bawah.
                </p>
                <label className="flex min-h-10 items-start gap-2 text-sm text-primary">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4"
                    checked={overwriteAck}
                    onChange={(event) => setOverwriteAck(event.target.checked)}
                  />
                  <span>Saya memahami data akun yang bertabrakan akan ditimpa.</span>
                </label>
              </div>
            ) : null}

            {error ? (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            ) : null}

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Button variant="secondary" onClick={() => onOpenChange(false)}>
                Batal
              </Button>
              <Button onClick={() => void handleConfirm()} disabled={!canConfirm}>
                {submitting ? "Memigrasikan…" : "Konfirmasi migrasi"}
              </Button>
            </div>
          </div>
        ) : null}

        {result ? (
          <div className="space-y-4">
            <p role="status" className="rounded-control border border-success p-3 text-sm text-primary">
              Migrasi selesai: {result.migrated.documentIds.length} dokumen dan{" "}
              {result.migrated.projectIds.length} proyek disalin ke akun ini
              {result.skipped.length > 0 ? `; ${result.skipped.length} item dilewati` : ""}.
            </p>
            <p className="text-xs text-secondary">
              Data tamu asli tetap tersimpan di perangkat. Verifikasi jumlah data akun:{" "}
              {result.verification?.targetDocumentCount ?? 0} dokumen,{" "}
              {result.verification?.targetProjectCount ?? 0} proyek.
            </p>
            <div className="flex justify-end">
              <Button onClick={() => onOpenChange(false)}>Tutup</Button>
            </div>
          </div>
        ) : null}

        {!loading && !plan && error ? (
          <div className="space-y-3">
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => onOpenChange(false)}>
                Tutup
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
