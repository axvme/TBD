# Stage 01 — Fondasi Aplikasi dan Platform Local-First

**Status:** Prepared — Stage 00 reviewed; ready for execution when this prompt is supplied to the Freebuff coding agent. Tidak diperlukan persetujuan stage tambahan.

## Tujuan dan prasyarat

Membangun fondasi minimal responsive web application dan batas modular sesuai baseline Technical Architecture. Stage 00 telah memvalidasi repository dan menyusun rencana; tidak ada aplikasi yang sudah dibuat. Implementasi aplikasi dimulai pada Stage 01.

Prasyarat: gunakan branch kerja yang diizinkan, verifikasi HEAD aktual, dan baca hanya dokumen serta bagian yang relevan. Jangan mengubah `main`.

## Baca terlebih dahulu

PROJECT_INDEX, AI_ONBOARDING, bagian platform/auth/local-first pada PRD, bagian architecture/stack/security pada Technical Architecture, bagian shell/responsive/accessibility pada UI/UX, Development Master Prompt, Efficiency Standard, QA, dan checkpoints.

## Tugas

1. Siapkan struktur modular monolith dan batas adapter sesuai stack baseline: pnpm Workspaces + Turborepo, TypeScript, React + Vite, Tailwind, Radix UI, TanStack Router/Query, Zustand, Fastify, PostgreSQL + Drizzle, Zod, Dexie, Vitest, React Testing Library, dan Playwright. Jangan mengganti stack tanpa alasan kompatibilitas yang terdokumentasi.
2. Konfigurasikan strict TypeScript, build/lint/test scripts, environment validation, dan safe secret handling.
3. Implementasikan responsive shell, navigation, fondasi theme, dan accessible primitives.
4. Implementasikan fondasi identity/authentication tanpa membuat ketergantungan pada pendaftaran OAuth atau layanan berbayar:
   - Guest/local mode harus berfungsi.
   - Definisikan kontrak `AuthService` dan adapter boundary yang netral vendor.
   - Bangun dan uji bagian account/session lifecycle yang dapat diverifikasi secara lokal.
   - Google Sign-In boleh disiapkan melalui kontrak/adapter, tetapi jangan mengklaim integrasi aktif atau mencoba mendaftarkan OAuth app. Aktivasi live OAuth menunggu kredensial/client registration oleh Owner.
   - Jangan memakai mock seolah-olah autentikasi provider live telah berhasil. Test adapter hanya untuk pengujian otomatis dan harus diberi label jelas.
   - Jika email delivery untuk verifikasi/reset belum tersedia, siapkan kontrak dan test lokal tanpa mengirim email sungguhan atau mengklaim alur produksi selesai.
5. Siapkan local-first persistence, schema versioning/migrations, dan safe local data handling menggunakan IndexedDB + Dexie.
6. Definisikan typed contracts untuk documents, projects, preferences, sync status, provider adapters, dan errors.
7. Implementasikan guest/local mode dan account transition sesuai PRD; migrasi tidak boleh menimpa data tanpa deteksi konflik dan konfirmasi.
8. Tambahkan redacted observability; jangan pernah mencatat plaintext, tokens, API secrets, atau private keys ke log.
9. Siapkan CI/local developer commands jika didukung lingkungan. Workflow CI harus menjalankan lint, typecheck, test, dan build; jangan mengklaim CI aktif sebelum workflow berhasil dijalankan.

## Batas keamanan dan ruang lingkup

- Jangan mengimplementasikan E2EE cryptography sebelum Stage 03 dan internal AI security design review gate; jangan mengklaim E2EE tersedia.
- Jangan mengirim workspace content ke cloud persistence, sync, AI, atau external storage sebelum E2EE dan gate yang relevan tersedia.
- Jangan mengklaim sync, collaboration, atau provider integration sudah tersedia.
- Jangan melakukan OAuth/app registration, menggunakan paid service, mengaktifkan billing, deployment, atau merge ke `main`.
- Jangan menambahkan terminal/runtime sandbox, debugger, Git integration, extension framework/marketplace, atau advanced LSP sebagai acceptance baseline Stage 01/02.

## Hasil kerja dan kriteria penerimaan

App shell, module boundaries, typed contracts, local persistence, guest mode, auth foundation yang dapat diuji lokal, konfigurasi build/test/lint, contoh environment tanpa secrets, CI dasar, serta docs/checkpoints yang diperbarui.

Aplikasi dapat dibangun secara reproducible; data lokal tetap tersedia setelah reload/restart; migrations diuji; guest/local mode diuji; bagian auth/session yang benar-benar diimplementasikan diuji; UI responsive/accessibile; dan logs tidak membocorkan secrets. OAuth live, email delivery produksi, cloud sync, dan E2EE harus ditandai belum aktif/belum diuji jika prasyarat eksternalnya belum tersedia.

## Pengujian dan kondisi penghentian

Lakukan unit/integration/migration/persistence/auth/responsive/accessibility/redaction tests. Hentikan hanya bagian yang benar-benar memerlukan keputusan Owner atau tindakan eksternal terpisah. Ketiadaan OAuth credentials, email provider, atau hosting tidak boleh menghentikan fondasi lokal yang tidak bergantung padanya; dokumentasikan sebagai deferred integration.

Jika paid service diperlukan, jangan mengaktifkannya. Jika perubahan visi, mandatory scope, atau arsitektur fundamental tampak diperlukan, catat opsi dan dampaknya untuk Owner.

## Repository workflow

Kerjakan hanya pada `docs/cross-document-audit-2026-12` atau workspace Freebuff yang secara eksplisit dipetakan ke tip branch tersebut. Verifikasi branch dan HEAD sebelum menulis. Setelah perubahan Stage 01 lulus pemeriksaan, commit dan push perubahan Stage 01 ke branch kerja tersebut; jangan menyertakan perubahan tak terkait. Jangan membuat PR, merge, menyentuh `main`, atau deploy.

## Persetujuan

Pemberian prompt ini mengotorisasi pelaksanaan Stage 01 dalam ruang lingkupnya, termasuk commit/push hasil Stage 01 yang telah diverifikasi ke branch kerja yang disebutkan. Otorisasi ini tidak mencakup paid services, OAuth/app registration, tindakan destruktif, perubahan arsitektur fundamental, merge ke `main`, atau deployment.
