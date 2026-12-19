# Stage 03 — End-to-End Encryption dan Siklus Key

**Status:** Stage 03A (desain dan security readiness) — **Executed, Design Ready for Independent Review**, bukan implementation acceptance. Stage 03B (implementasi E2EE) — Prepared, Dependency-Gated setelah independent design review. Prompt ini menjadi instruksi eksekusi untuk sub-stage yang disebutkan ketika diberikan kepada AI coding agent. Tidak diperlukan persetujuan stage tambahan untuk pekerjaan rutin dalam cakupan; independent review dan gate tetap wajib.

## Tujuan dan prasyarat

Mengimplementasikan dan memverifikasi secara independen E2EE di sisi client untuk setiap jenis konten wajib MVP. Memerlukan Stage 00 telah diterima, crypto protocol/library ADR yang difinalisasi berdasarkan Stage 00 dan ditinjau secara independen, threat model, metadata inventory, desain identity/device dan recovery, serta independent security review.

Stage 03 dipisah menjadi dua sub-stage yang tidak boleh dilompati:

- **Stage 03A — Desain dan security readiness.** Dokumentasi, analisis, dan verifikasi arsitektur keamanan. Tidak mengimplementasikan enkripsi atau mengubah perilaku aplikasi.
- **Stage 03B — Implementasi E2EE.** Implementasi client-side encryption/decryption, key lifecycle, dan kontrak boundary setelah independent design review selesai dan temuan desain yang relevan ditangani.

## Stage 03A — Desain dan security readiness

### Prasyarat
Stage 00/01/02 baseline; dokumen PRD/Technical Architecture/Security Test Plan/Acceptance Criteria/ADR drafts.

### Cakupan
Membuat dokumen kanonis di `docs/14-security-architecture/`:
- `THREAT_MODEL.md` — aset, trust boundary, kemampuan penyerang, STRIDE, mitigasi, verification test, residual risk.
- `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` — evaluasi library (`libsodium-wrappers-sumo`, `@noble/ciphers`/`@noble/hashes`, WebCrypto) dan rekomendasi; prinsip AEAD, KDF, wrapping, randomness, nonce, AAD, versioning, algorithm agility, key separation, forward compatibility, failure-safe.
- `KEY_LIFECYCLE_DESIGN.md` — account/device/resource keys, enrollment, binding, wrapping, recovery, revocation, rotation, history, backup/restore, password reset vs recovery, migrasi, destruction/retention, pencegahan akses Owner/Admin.
- `METADATA_INVENTORY.md` — seluruh metadata yang berpotensi terlihat server/provider/log/telemetry/pihak ketiga, plaintext/ciphertext, akses, kebutuhan, retensi, risiko, mitigasi, U/M/O.
- `INDEPENDENT_SECURITY_REVIEW_PLAN.md` — kualifikasi, independensi, scope desain/implementasi, evidence, severity, remediation/retest, acceptance gate, kandidat reviewer.
- Evaluasi seluruh konten wajib MVP dan area: local IndexedDB/Dexie, memory/browser exposure, XSS/CSP, PWA/service worker, cross-device key transfer, server ciphertext-only boundary, encrypted backup, AI consent boundary, future collaboration key distribution, external storage encrypted workspace mode; integrasi Modular Monolith + Service Abstraction/Adapter.
- Revisi prompt ini untuk memisahkan 03A dan 03B tanpa menghapus persyaratan MVP/melonggarkan gate.

### Batasan 03A (dilarang)
Implementasi encryption/decryption; menambah crypto dependency; mengubah database/IndexedDB schema atau authentication; mengubah source code aplikasi; mengirim data/source ke pihak ketiga; mengaktifkan cloud persistence/sync; menyimpan plaintext key/secret; mengklaim E2EE tersedia. Hanya dokumentasi, analisis, dan pengujian non-destruktif.

### Kriteria penerimaan 03A
- Kelima dokumen kanonis lengkap dan konsisten lintas dokumen (PRD, Technical Architecture, Security Test Plan, Acceptance Criteria, checkpoint).
- Evaluasi library memuat bukti/versi/audit/lisensi/keterbatasan yang diverifikasi dan rekomendasi beralasan.
- Threat coverage, metadata coverage, key lifecycle completeness, dan security acceptance criteria mapping lengkap.
- Source code, dependency, schema, auth, IndexedDB, dan perilaku aplikasi tidak berubah.
- Independent review belum dilakukan dan tidak diklaim; status akhir salah satu dari: Design Ready for Independent Review / Design Requires Revision / Blocked. Tidak boleh Implementation Accepted atau E2EE Verified.

### Verification 03A
Cross-document consistency, technical architecture consistency, dependency/library/license review, threat coverage, metadata coverage, key lifecycle completeness, security acceptance criteria mapping; verifikasi git diff hanya dokumentasi dan working tree bersih (kecuali artefak terlarang).

## Stage 03B — Implementasi E2EE

**Status:** Prepared — Dependency-Gated. Dimulai hanya setelah: Stage 03A selesai dengan status Design Ready for Independent Review, independent design review selesai, temuan Critical/High desain ditangani, dan ADR kriptografi difinalisasi.

### Baca terlebih dahulu
Bagian E2EE/security/AI/collaboration/storage pada PRD; E2EE/identity/storage/sync/collaboration/backup/AI pada Technical Architecture; Security & Encryption Center/consent pada UI/UX; Security Test Plan; Acceptance Criteria; ADR yang telah disetujui; dan `docs/14-security-architecture/*`.

### Cakupan
Notepad modes, code contents, workspace documents/files/attachments, saved AI conversations/prompts/context/outputs, collaboration content/comments/discussions, backup, dan versioned content.

### Tugas
1. Terapkan threat model, keputusan library/audited library, dan rekomendasi independent design review sebagai ADR final.
2. Implementasikan identity/device keys, enrollment, authentication binding, key wrapping/envelopes, per-resource keys, versioning, rotation, revocation, recovery/lost device, dan history sesuai `KEY_LIFECYCLE_DESIGN.md` dan ADR.
3. Implementasikan serialization, authenticated encryption interfaces, nonce/IV handling, derivation/wrapping, serta algorithm agility hanya sesuai ADR yang disetujui; jangan membuat primitive/protokol kriptografi sendiri.
4. Implementasikan client encryption/decryption; cegah server menerima plaintext pada jalur normal storage/sync.
5. Simpan ciphertext dan encrypted key envelopes secara terpisah dari minimum metadata; ikuti `METADATA_INVENTORY.md`.
6. Implementasikan device/recovery UX tanpa backdoor Owner/Admin atau paparan plaintext key.
7. Pertahankan search/index secara lokal; jangan mengunggah plaintext index tanpa desain/persetujuan eksplisit.
8. Enkripsi backups/version content dan verifikasi restore/key association.
9. Redaksi logs, telemetry, crash reports, analytics, dan queues agar tidak membocorkan data sensitif.
10. Integrasikan AI consent boundary contracts; transmisi AI yang sebenarnya menjadi bagian Stage 07.
11. Tambahkan test keamanan E2EE sesuai Security Test Plan dan verifikasi seluruh klaim dengan bukti aktual.

### Kriteria penerimaan dan bukti 03B
Semua konten dalam cakupan dienkripsi sebelum cloud persistence/sync; tidak ada plaintext/key yang tidak diizinkan di server, storage, logs, atau backups; enrollment, multi-device, recovery, revocation, rotation, dan history terverifikasi; kasus tampering/wrong-key gagal dengan aman; independent review tidak memiliki blocker yang belum terselesaikan. Jalankan seluruh E2EE security tests, storage/network inspection, recovery, dan multi-device tests. Acceptance gate tetap penuh: tidak ada pelonggaran persyaratan MVP.

### Kondisi penghentian dan persetujuan
Setiap key exposure, plaintext leakage, unauthenticated ciphertext, recovery bypass, data loss, atau temuan critical dari review yang belum diselesaikan harus menghentikan pekerjaan. Jangan berimprovisasi dalam cryptography. Pemberian prompt ini mengotorisasi pelaksanaan Stage 03 sesuai ruang lingkupnya. Crypto design wajib melalui independent security review sebelum acceptance; perubahan arsitektur fundamental dan layanan berbayar tetap memerlukan keputusan/otorisasi Owner. Destructive migrations, paid services, commit, merge, dan deployment memerlukan persetujuan terpisah.
