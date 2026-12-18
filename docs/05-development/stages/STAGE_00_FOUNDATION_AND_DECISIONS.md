# Stage 00 — Fondasi, Validasi Repository, dan Pengambilan Keputusan

**Status:** Draft — Menunggu Persetujuan Owner. **Pelaksanaan:** Dilarang sebelum stage ini disetujui secara eksplisit.

## Tujuan dan prasyarat

Memverifikasi repository, development environment, dependensi arsitektur, batasan biaya, dan keputusan yang belum terselesaikan sebelum implementasi dimulai. Stage ini memerlukan persetujuan Owner untuk Stage 00 dan akses ke branch yang telah diizinkan. Tidak diperbolehkan menggunakan layanan berbayar, billing, public OAuth registration, atau deployment.


## Kondisi awal repository

Proyek dimulai dari pembangunan aplikasi baru. Repository terutama berisi dokumentasi dan spesifikasi; kondisi source code, build, tests, serta implementasi fitur harus diverifikasi langsung. Dokumen atau konfigurasi pendukung tidak boleh dianggap sebagai bukti bahwa aplikasi telah dibangun.

## Baca terlebih dahulu

PROJECT_INDEX, AI_ONBOARDING, Product Vision, PRD, Technical Architecture, UI/UX, Development Master Prompt, Development Efficiency Standard, serta dokumen QA/checkpoint/release yang relevan.

## Tugas

1. Perlakukan proyek sebagai pembangunan aplikasi baru (greenfield). Repository saat ini terutama berisi dokumentasi dan spesifikasi; verifikasi branch/HEAD/tree aktual, working tree, source files, package manifests, tests, CI, dan checkpoints. Identifikasi dan catat komponen aplikasi yang belum tersedia; implementasi dilakukan pada stage berikutnya hanya setelah stage terkait disetujui Owner. Jangan menyimpulkan implementasi dari keberadaan dokumentasi, konfigurasi, folder, atau placeholder.
2. Inventarisasi runtime/tooling, batas sumber daya lokal, dependencies, tests yang tersedia, serta status build.
3. Petakan modul MVP, dependensi, blockers, dan risiko.
4. Evaluasi infrastruktur pengembangan berdasarkan arsitektur portable/vendor-neutral dan target biaya Rp0 untuk Development AI serta development infrastructure; catat batas free tier dan seluruh catatannya. Biaya operasional produk dan Product AI harus dipisahkan dalam analisis dan tidak boleh diasumsikan wajib Rp0.
5. Buat draft ADR untuk E2EE/key lifecycle, identity/device enrollment/recovery, sync/conflicts, provider adapters, metadata, dan batas plaintext AI.
6. Bandingkan crypto libraries yang terpelihara, telah diaudit, dan sesuai dengan dukungan platform; jangan menciptakan algoritma atau menyetujui protokol sendiri. Definisikan scope, kriteria, dan kebutuhan independent security review yang wajib diselesaikan sebelum E2EE dinyatakan diterima. Stage 00 hanya merencanakan dan mendokumentasikan review tersebut; jangan mengklaim review telah dilakukan atau menganggap AI self-review sebagai independent security review. Review aktual dilakukan pada tahap E2EE sesuai rencana dan tidak boleh menimbulkan biaya tanpa persetujuan Owner.
7. Teliti kemampuan API dan prasyarat yang terdokumentasi untuk Google Drive, OneDrive, Dropbox, dan Nextcloud. Jangan mengklaim telah melakukan live test atau mendaftarkan aplikasi.
8. Usulkan urutan implementasi berbasis bukti dan identifikasi keputusan yang memerlukan masukan Owner.

## Hasil kerja dan kriteria penerimaan

Laporan repository/environment dengan commit yang tepat; dependency/risk register; draft ADR yang mencantumkan alternatif dan pertanyaan yang belum terjawab; catatan kelayakan biaya/provider; serta checkpoints dan handoff yang diperbarui. Setiap klaim faktual wajib memiliki bukti. Hal yang belum diketahui harus tetap dinyatakan belum diketahui. Tidak boleh menggunakan paid resource, melakukan app registration, merge, atau deployment.

## Pengujian dan kondisi penghentian

Lakukan pemeriksaan source code, package manifests, application configuration, runtime state, dan data pengguna secara read-only serta inventarisasi tests yang sudah ada. Stage 00 adalah tahap validasi/perencanaan, bukan tahap implementasi aplikasi. Stage 00 boleh membuat atau memperbarui artefak perencanaan saja—laporan validasi, dependency/risk register, draft ADR, catatan kelayakan provider/biaya, dan checkpoint/handoff—tanpa mengubah source code, dependensi aplikasi, konfigurasi runtime, schema, atau data pengguna. Catat perintah dan hasil secara tepat jika dijalankan; jika tidak dijalankan, tulis Not Run. Setiap perubahan dokumentasi perencanaan harus berada dalam branch yang diizinkan; commit tetap memerlukan persetujuan terpisah. Hentikan pekerjaan jika kondisi repository tidak konsisten, terdapat keputusan berdampak tinggi yang belum terselesaikan, ada biaya yang diperlukan, atau terdapat kekurangan dalam desain keamanan.

## Persetujuan

Persetujuan Owner diperlukan untuk memulai. Persetujuan terpisah diperlukan untuk keputusan arsitektur, paid infrastructure, OAuth registration, commit, merge, dan deployment. Handoff Stage 00 harus diterima sebelum Stage 01 dimulai.