# Stage 04 — Encrypted Real-Time Sync, Offline Queue, dan Recovery

**Status:** Prepared — Dependency-Gated. Prompt ini menjadi instruksi eksekusi untuk stage yang disebutkan ketika diberikan kepada AI coding agent. Tidak diperlukan persetujuan stage tambahan.

## Tujuan dan prasyarat

Menghadirkan sync lintas perangkat untuk akun yang sama dengan tetap menjaga local-first editing, E2EE, pekerjaan offline, dan integritas conflict. Memerlukan local persistence Stage 01, E2EE interfaces Stage 03, serta sync/version/concurrency/metadata contracts yang difinalisasi pada tahap desain sebelumnya.

## Baca terlebih dahulu

Bagian sync/offline/conflict/backup pada PRD; local-first/sync/data/E2EE/conflict/backup pada Technical Architecture; Sync & Conflict Center pada UI/UX; QA matrix/security plan/acceptance; serta ADR yang telah disetujui.

## Tugas

1. Sinkronkan encrypted content dan authorized key envelopes antarperangkat.
2. Gunakan stable operation IDs, idempotent retry, acknowledgement-based status, serta version/concurrency checks.
3. Simpan offline operations secara persisten dan pertahankan queue setelah reload/restart.
4. Deteksi stale writes/conflicts dan pertahankan versi yang saling bersaing.
5. Sediakan compare/keep-both/reviewed merge jika didukung; jangan menerapkan silent last-write-wins.
6. Bedakan Saved Locally, Pending Sync, Syncing, Synced, Offline, Sync Error, dan Conflict berdasarkan kondisi aktual.
7. Integrasikan encrypted backup/version integrity dan restore.
8. Tangani duplicate/out-of-order events, partial failures, quotas, serta perubahan account/session.
9. Jangan masukkan plaintext dan key material ke logs/diagnostics.

## Kriteria penerimaan dan bukti

Multi-device sync berjalan benar; pekerjaan offline tetap tersedia setelah restart; retries bersifat idempotent; conflicts mempertahankan versi hingga diselesaikan secara eksplisit; status Synced hanya diberikan setelah remote acknowledgement; tidak ada silent overwrite/data loss/plaintext leakage. Uji multi-device, offline/reconnect, replay, concurrency, network failure, backup/restore, dan storage inspection.

## Kondisi penghentian dan persetujuan

Hentikan pekerjaan jika terjadi local operation yang hilang, false acknowledgement, conflict yang tertimpa, distribusi key tanpa izin, atau version mismatch. Pemberian prompt ini mengotorisasi pelaksanaan Stage 04 setelah dependency E2EE terpenuhi. Perubahan arsitektur fundamental, migrations destruktif, paid infrastructure, commit/push bila belum diotorisasi, merge, dan deployment tetap memerlukan otorisasi terpisah.