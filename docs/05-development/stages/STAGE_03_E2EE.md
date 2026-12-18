# Stage 03 — End-to-End Encryption dan Siklus Key

**Status:** Prepared — Dependency-Gated. Prompt ini menjadi instruksi eksekusi untuk stage yang disebutkan ketika diberikan kepada AI coding agent. Tidak diperlukan persetujuan stage tambahan.

## Tujuan dan prasyarat

Mengimplementasikan dan memverifikasi secara independen E2EE di sisi client untuk setiap jenis konten wajib MVP. Memerlukan Stage 00 telah diterima, crypto protocol/library ADR yang difinalisasi berdasarkan Stage 00 dan ditinjau secara independen, threat model, metadata inventory, desain identity/device dan recovery, serta independent security review.

## Baca terlebih dahulu

Bagian E2EE/security/AI/collaboration/storage pada PRD; E2EE/identity/storage/sync/collaboration/backup/AI pada Technical Architecture; Security & Encryption Center/consent pada UI/UX; Security Test Plan; Acceptance Criteria; dan ADR yang telah disetujui.

## Cakupan

Notepad modes, code contents, workspace documents/files/attachments, saved AI conversations/prompts/context/outputs, collaboration content/comments/discussions, backup, dan versioned content.

## Tugas

1. Finalisasi threat model, trust boundaries, penilaian audited library, dan independent review.
2. Spesifikasikan identity/device keys, enrollment, authentication binding, key wrapping/envelopes, per-resource keys, versioning, rotation, revocation, recovery/lost device, dan history.
3. Spesifikasikan serialization, authenticated encryption interfaces, nonce/IV handling, derivation/wrapping, serta algorithm agility hanya sesuai ADR yang disetujui.
4. Implementasikan client encryption/decryption; cegah server menerima plaintext pada jalur normal storage/sync.
5. Simpan ciphertext dan encrypted key envelopes secara terpisah dari minimum metadata.
6. Implementasikan device/recovery UX tanpa backdoor Owner/Admin atau paparan plaintext key.
7. Pertahankan search/index secara lokal; jangan mengunggah plaintext index tanpa desain/persetujuan eksplisit.
8. Enkripsi backups/version content dan verifikasi restore/key association.
9. Redaksi logs, telemetry, crash reports, analytics, dan queues agar tidak membocorkan data sensitif.
10. Integrasikan AI consent boundary contracts; transmisi AI yang sebenarnya menjadi bagian Stage 07.

## Kriteria penerimaan dan bukti

Semua konten dalam cakupan dienkripsi sebelum cloud persistence/sync; tidak ada plaintext/key yang tidak diizinkan di server, storage, logs, atau backups; enrollment, multi-device, recovery, revocation, rotation, dan history terverifikasi; kasus tampering/wrong-key gagal dengan aman; independent review tidak memiliki blocker yang belum terselesaikan. Jalankan seluruh E2EE security tests, storage/network inspection, recovery, dan multi-device tests.

## Kondisi penghentian dan persetujuan

Setiap key exposure, plaintext leakage, unauthenticated ciphertext, recovery bypass, data loss, atau temuan critical dari review yang belum diselesaikan harus menghentikan pekerjaan. Jangan berimprovisasi dalam cryptography. Pemberian prompt ini mengotorisasi pelaksanaan Stage 03 sesuai ruang lingkupnya. Crypto design wajib melalui independent security review sebelum acceptance; perubahan arsitektur fundamental dan layanan berbayar tetap memerlukan keputusan/otorisasi Owner. Destructive migrations, paid services, commit, merge, dan deployment memerlukan persetujuan terpisah.