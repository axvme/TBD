# Stage 01 — Fondasi Aplikasi dan Platform Local-First

**Status:** Prepared — Dependency-Gated. Prompt ini menjadi instruksi eksekusi untuk stage yang disebutkan ketika diberikan kepada AI coding agent. Tidak diperlukan persetujuan stage tambahan.

## Tujuan dan prasyarat

Membangun fondasi minimal responsive web application dan batas modular. Memerlukan penerimaan Stage 00, baseline architecture/stack pada Technical Architecture, branch yang diizinkan, serta ruang lingkup akses tulis yang jelas.

## Baca terlebih dahulu

PROJECT_INDEX, AI_ONBOARDING, bagian platform/auth/local-first pada PRD, bagian architecture/stack/security pada Technical Architecture, bagian shell/responsive/accessibility pada UI/UX, Development Master Prompt, Efficiency Standard, QA, dan checkpoints.

## Tugas

1. Siapkan struktur modular monolith dan batas adapter.
2. Konfigurasikan strict TypeScript, build/lint/test scripts, environment validation, dan safe secret handling.
3. Implementasikan responsive shell, navigation, fondasi theme, dan accessible primitives.
4. Implementasikan hanya authentication/account lifecycle yang telah disetujui setelah provider/security design mendapat persetujuan.
5. Siapkan local-first persistence, schema versioning/migrations, dan safe local data handling.
6. Definisikan typed contracts untuk documents, projects, preferences, sync status, provider adapters, dan errors.
7. Implementasikan guest/local mode dan account transition sesuai PRD.
8. Tambahkan redacted observability; jangan pernah mencatat plaintext, tokens, API secrets, atau private keys ke log.
9. Siapkan CI/local developer commands jika didukung lingkungan.

## Pengecualian ruang lingkup

Jangan mengimplementasikan E2EE cryptography sebelum Stage 03 dan ADR disetujui; jangan mengklaim telah tersedia sync, collaboration, atau provider integration; tidak boleh menggunakan paid service, melakukan billing, deployment, atau merge ke main.

## Hasil kerja dan kriteria penerimaan

App shell, module boundaries, typed contracts, local persistence, approved auth foundation, konfigurasi build/test/lint, contoh environment tanpa secrets, serta docs/checkpoints. Aplikasi dapat dibangun secara reproducible; data lokal tetap tersedia setelah reload/restart; migrations dan auth telah diuji; UI responsive/accessibile; dan logs tidak membocorkan secrets.

## Pengujian dan kondisi penghentian

Lakukan unit/integration/migration/persistence/auth/responsive/accessibility/redaction tests. Hentikan pekerjaan jika kepemilikan auth/data belum jelas, migration berisiko, paid service diperlukan, atau jaminan local-first melemah.

## Persetujuan

Pemberian prompt ini mengotorisasi pelaksanaan Stage 01 dalam ruang lingkupnya. Otorisasi terpisah tetap diperlukan untuk paid services, perubahan arsitektur fundamental, commit/push bila belum diotorisasi, merge, dan deployment.