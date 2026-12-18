# Stage 02 — Inti Professional Notepad dan Code Editor

**Status:** Draft — Menunggu Persetujuan Owner. **Pelaksanaan:** Dilarang sebelum stage ini disetujui secara eksplisit.

## Tujuan dan prasyarat

Menghadirkan alur inti Notepad Rich Text, Markdown, Plain Text, dan Code Editor yang dapat digunakan tanpa AI serta tetap menjaga data lokal. Memerlukan penerimaan Stage 01 dan persetujuan keputusan editor/file format.

## Baca terlebih dahulu

Bagian Notepad/Code Editor/file-management pada PRD; editor/runtime pada Technical Architecture; editor/mobile/keyboard pada UI/UX; Development Master Prompt; QA matrix dan checkpoints.

## Tugas

1. Implementasikan ketiga mode Notepad dan fitur inti Code Editor yang telah disepakati.
2. Implementasikan dukungan bahasa yang disetujui, syntax highlighting, tabs, search/replace, undo/redo, language selection, dan status.
3. Implementasikan document lifecycle: create/open/rename/favorite/recent/import/export, serta safe delete.
4. Pertahankan konten file yang tidak dikenal atau tidak didukung; jangan pernah mengubah atau membuang konten secara diam-diam.
5. Implementasikan autosave/local persistence, unsaved indicators, dan reload recovery.
6. Implementasikan layout desktop/tablet/mobile serta perilaku mobile keyboard accessory.
7. AI harus tetap opsional; editor harus dapat digunakan secara offline dan ketika AI dinonaktifkan.
8. Tambahkan cakupan accessibility, keyboard, large-document, dan performance.

## Pengecualian ruang lingkup

Jangan mengklaim E2EE sebelum Stage 03, cloud sync/collaboration/provider file operations, atau runtime features yang belum didukung (terminal/debugger/LSP/extensions).

## Hasil kerja dan kriteria penerimaan

Editor lokal yang berfungsi, format/language registry, document lifecycle, import/export, responsive UI, dan tests. Ketiga mode Notepad dan alur Code Editor yang disepakati berfungsi secara lokal; tidak ada silent data corruption; save/error states menyampaikan kondisi sebenarnya; tests desktop/mobile lulus.

## Pengujian dan kondisi penghentian

Lakukan tests untuk editing, history, tabs, persistence, import/export, language mapping, keyboard, responsive, accessibility, serta corruption/recovery. Hentikan pekerjaan jika conversion berisiko menyebabkan data loss atau memerlukan layanan/runtime yang belum disetujui.

## Persetujuan

Persetujuan Owner diperlukan untuk Stage 02; persetujuan terpisah diperlukan untuk perubahan scope, paid services, commit, merge, dan deployment.