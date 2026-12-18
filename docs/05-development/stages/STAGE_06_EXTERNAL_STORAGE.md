# Stage 06 — Integrasi External Cloud Storage

**Status:** Prepared — Dependency-Gated. Prompt ini menjadi instruksi eksekusi untuk stage yang disebutkan ketika diberikan kepada AI coding agent. Tidak diperlukan persetujuan stage tambahan.

## Tujuan dan prasyarat

Mengimplementasikan Google Drive, OneDrive, Dropbox, dan Nextcloud dengan kedua mode yang diwajibkan. Memerlukan provider feasibility Stage 00, batas E2EE Stage 03, adapter/OAuth/token design yang difinalisasi; app registration tetap memerlukan otorisasi terpisah, serta test environments. App registrations atau paid accounts memerlukan persetujuan terpisah.

## Baca terlebih dahulu

External Cloud Storage pada PRD; provider adapters/E2EE/OAuth/storage/sync/metadata pada Technical Architecture; provider flows pada UI/UX; provider capability ADRs; serta QA provider matrix/security plan.

## Cakupan wajib

Uji setiap provider secara independen. Kedua mode wajib tersedia dengan memperhatikan kemampuan API yang terdokumentasi dan telah diverifikasi:

A. **Encrypted Workspace Storage:** client mengenkripsi product-managed workspace content sebelum upload; provider menerima ciphertext dan minimum metadata.

B. **General External File Access:** pengguna mengakses ordinary external files melalui OAuth scopes/API yang eksplisit; file dapat berupa plaintext di provider kecuali pengguna secara eksplisit memilih encryption workflow.

## Tugas

1. Implementasikan adapter terpisah yang vendor-neutral dan capability discovery.
2. Implementasikan least-privilege OAuth, secure token storage, expiry/refresh/revocation/disconnect.
3. Implementasikan connect/browse/select/open/edit/save-back/upload/download dan move hanya jika didukung.
4. Enkripsi workspace uploads di sisi client; restore hanya pada perangkat yang berwenang.
5. Ungkapkan secara jelas risiko plaintext/provider exposure pada general files serta pilihan pengguna.
6. Bedakan local cache/offline availability/provider acknowledgement/sync status.
7. Tangani rate limits, partial upload, file limits, conflicts, dan unsupported operations tanpa menghilangkan pekerjaan lokal.
8. Dokumentasikan scopes, metadata yang dapat dilihat provider, quotas, app verification, dan limitations.
9. Jalankan live tests secara independen untuk setiap provider dan kedua mode; mocks atau keberhasilan satu provider tidak cukup.

## Kriteria penerimaan dan bukti

Tersedia capability matrix terpisah yang telah diverifikasi dan live evidence untuk keempat provider; kedua mode diuji secara independen; workspace ciphertext telah dikonfirmasi; paparan general-file telah diungkapkan; OAuth menerapkan least privilege; kegagalan provider tidak menghilangkan perubahan lokal; unsupported operations tidak dipromosikan sebagai fitur yang tersedia. Catat API/version/date/scopes/environment/results tanpa mengungkap secrets.

## Kondisi penghentian dan persetujuan

Jika suatu provider tidak dapat mendukung salah satu mode wajib dengan aman, dokumentasikan batasan secara tepat dan minta keputusan Owner; jangan diam-diam menghapus persyaratan atau mengklaim dukungan. Tidak boleh melakukan paid upgrade/app registration tanpa persetujuan. Pemberian prompt ini mengotorisasi desain dan implementasi Stage 06 dalam lingkungan yang telah tersedia. OAuth/app registration, paid accounts/services, commit/push bila belum diotorisasi, merge, dan deployment tetap memerlukan otorisasi terpisah.