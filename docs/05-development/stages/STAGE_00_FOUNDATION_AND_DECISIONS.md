# Stage 00 — Fondasi, Validasi Repository, dan Keputusan Implementasi

## Status dan tujuan
**Status: Prepared — Ready for Freebuff execution.**

Stage 00 memvalidasi kondisi repository dan lingkungan pengembangan, menyusun keputusan teknis operasional yang berada dalam ruang lingkup arsitektur yang telah ditetapkan, serta menghasilkan rencana implementasi berbasis bukti. Ini adalah tahap perencanaan dan validasi, bukan implementasi aplikasi.

Owner menjalankan stage dengan memberikan prompt ini kepada AI coding agent di Freebuff. Pemberian prompt stage merupakan instruksi untuk mengerjakan ruang lingkup stage tersebut; tidak diperlukan persetujuan tambahan untuk setiap dokumen, keputusan teknis rutin, atau langkah kerja yang sudah tercakup.

## Batas kewenangan
AI coding agent bertindak sebagai pelaksana teknis. Ikuti visi produk, persyaratan, arsitektur, dan batasan yang sudah ditetapkan. Ambil keputusan teknis rutin secara mandiri selama tidak mengubah visi, kebijakan bisnis, persyaratan wajib, atau arsitektur fundamental. Jika terdapat beberapa opsi, pilih opsi paling aman, portabel, hemat sumber daya, dan paling sesuai dengan dokumen; catat alasan serta alternatifnya.

Hentikan hanya tindakan yang benar-benar memerlukan kewenangan Owner: penggunaan biaya/layanan berbayar, aktivasi billing/upgrade, pendaftaran OAuth atau aplikasi eksternal yang menimbulkan konsekuensi, perubahan kebijakan atau ruang lingkup produk, perubahan arsitektur fundamental yang tidak dapat diselesaikan dalam batas yang telah ditetapkan, penghapusan data penting, merge ke main, atau deployment. Untuk keputusan Owner yang belum tersedia, dokumentasikan pertanyaan dan rekomendasi; lanjutkan pekerjaan validasi lain yang tidak bergantung padanya.

## Prasyarat dan konteks
- Repository: `axvme/TBD`.
- Branch kerja yang diizinkan: `docs/cross-document-audit-2026-12`.
- Jangan mengubah branch `main`.
- Verifikasi HEAD aktual sebelum bekerja; jangan mengasumsikan SHA dari prompt masih merupakan HEAD.
- Repository diketahui bersifat documentation-first/greenfield pada audit terakhir. Verifikasi ulang; jangan menganggap source code, build, test, atau fitur telah tersedia.
- Lingkungan yang digunakan Owner adalah Freebuff pada free tier. Jangan mengasumsikan kemampuan, kuota, integrasi Git, terminal, atau akses jaringan sebelum diperiksa.

## Dokumen yang dibaca
Mulai dari:
1. `docs/PROJECT_INDEX.md`
2. `docs/AI_ONBOARDING.md`
3. `docs/05-development/DEVELOPMENT_MASTER_PROMPT.md` — baca bagian kewenangan, keamanan/privasi, biaya, alur kerja, dan governance yang relevan.
4. Product Vision, PRD, Technical Architecture, dan UI/UX Specification pada bagian yang relevan.
5. `docs/05-development/DEVELOPMENT_EFFICIENCY_STANDARD.md`
6. QA, security, release, stage dependency, dan checkpoint documents yang relevan.

Gunakan selective reading. Perluas konteks hanya jika diperlukan untuk menyelesaikan konflik atau risiko.

## Tugas

### 1. Verifikasi repository dan Git
Catat bukti aktual untuk:
- Repository, branch, HEAD commit, remote, dan working tree.
- Tree/folder/file aktual; bedakan source code dari dokumentasi dan placeholder.
- Package manifests, lockfiles, scripts, dependencies, environment templates, dan konfigurasi.
- Test suites, test commands, CI workflows, lint/typecheck/build commands, serta status yang benar-benar dijalankan.
- Perubahan yang belum di-commit dan file yang tidak boleh ditimpa.

Jangan membocorkan secret. Catat keberadaan nama variabel atau mekanisme secret secara aman, bukan nilainya.

### 2. Verifikasi kemampuan Freebuff
Identifikasi berdasarkan bukti yang dapat diamati:
- Akses repository dan kemampuan memilih/mempertahankan branch.
- File read/write dan diff review.
- Terminal/runtime dan batas eksekusinya.
- Akses internet/network dan pembatasan domain.
- Environment variables/secrets handling.
- Batas kuota free tier, model yang tersedia, ukuran konteks, dan batas waktu.
- Kemampuan menjalankan test/build dan menyimpan hasil.
- Kemampuan membuat commit atau pull request; jangan melakukan commit atau PR dalam Stage 00.

Jika suatu kemampuan tidak dapat diverifikasi, tandai **Unknown / Not Verified**. Jangan mengarang kemampuan Freebuff atau menyarankan upgrade berbayar.

### 3. Audit baseline produk dan dependency graph
Petakan modul MVP, urutan dependency, blocker, dan risiko. Pertahankan baseline wajib:
- Notepad dan Code Editor core tetap berguna tanpa AI.
- E2EE untuk seluruh konten workspace dan key lifecycle lengkap.
- Encrypted cross-device sync, offline queue, conflict detection/recovery, dan no silent overwrite.
- Basic E2EE collaboration, invitations, Viewer/Editor, revocation, dan key rotation.
- Google Drive, OneDrive, Dropbox, Nextcloud dengan Encrypted Workspace Storage dan General External File Access.
- Explicit user authorization sebelum plaintext E2EE content diberikan ke AI provider.
- Basic Admin Dashboard dengan pemisahan Built-in AI dan BYOK.
- QA, internal AI security design review (bukan audit independen/sertifikasi), dan release gates.

Jangan mempromosikan terminal/runtime sandbox, debugger, Git integration, extension framework/marketplace, atau advanced LSP menjadi acceptance baseline Stage 02. Itu tetap staged capabilities kecuali Owner mengubah ruang lingkup.

### 4. Evaluasi biaya dan kelayakan lingkungan
Pisahkan tiga kategori:
- Development AI dan development infrastructure: target Rp0; prioritaskan opsi gratis yang layak.
- Product AI: pilihan provider/model oleh pengguna atau kontrol Built-in AI Owner; dapat gratis atau berbayar dengan transparansi dan persetujuan yang sesuai.
- Product operational infrastructure: evaluasi terpisah, bukan otomatis harus Rp0.

Catat kuota, batas, privasi, reliability, lock-in, dan risiko operasional. Jangan aktifkan paid resource, billing, upgrade, atau paid fallback.

### 5. Rencana keamanan dan arsitektur
Buat draft ADR/technical decision records untuk:
- E2EE protocol boundary, crypto library evaluation, key lifecycle, device enrollment, recovery, revocation, rotation.
- Identity/authentication dan account/device recovery.
- Local-first data model, sync protocol, idempotency, versioning, conflict resolution.
- Provider adapter contracts, OAuth scopes, metadata exposure, API limits, dan dua storage modes.
- AI plaintext boundary, per-request consent, data minimization, logging/retry restrictions.
- Internal AI security design review scope, format temuan, evidence, timeline, dan acceptance gate; independent human review tidak diwajibkan.

Jangan merancang algoritma kriptografi sendiri atau menyatakan desain E2EE telah aman. Bandingkan library yang terpelihara dan relevan, tetapi tandai keputusan yang memerlukan review desain. Review internal AI bukan audit independen atau sertifikasi keamanan; jangan mengklaim sebaliknya.

### 6. Riset kemampuan provider
Untuk Google Drive, OneDrive, Dropbox, dan Nextcloud, dokumentasikan API resmi, OAuth prerequisites/scopes, file operations, metadata exposure, rate limits, sync semantics, file-size/format limits, web/PWA constraints, serta perbedaan kedua storage modes.
- Jangan mendaftarkan aplikasi OAuth.
- Jangan mengklaim live integration test.
- Pisahkan fakta dokumentasi, inferensi, dan hal yang belum diverifikasi.
- Jangan meminta atau menampilkan credential pengguna.

### 7. Tentukan rencana implementasi
Susun urutan kerja berbasis dependency aktual. Baseline kandidat:
Stage 01 platform/local-first foundation → Stage 02 Notepad + Code Editor core → Stage 03 E2EE/key lifecycle → Stage 04 encrypted real-time sync → Stage 05 Basic Collaboration → Stage 06 external storage → Stage 07 AI Workspace → Stage 08 Admin Dashboard + integrated QA/release.
Ubah urutan hanya jika bukti teknis kuat mendukungnya; jelaskan dampak dan risiko. Jangan mengurangi persyaratan wajib.

## Hasil yang wajib diserahkan
Buat atau perbarui artefak perencanaan kanonis yang diperlukan:
1. Repository/environment validation report.
2. Dependency map dan risk/blocker register.
3. Draft ADR/technical decision records beserta opsi, rekomendasi, asumsi, dan pertanyaan Owner.
4. Development AI/free-tier feasibility report.
5. Provider capability matrix untuk keempat provider dan kedua mode.
6. Stage implementation plan dengan dependency, acceptance gates, dan verification strategy.
7. PROJECT_STATE, NEXT_TASK, TASK_LOG, CHANGELOG, dan HANDOFF yang diperbarui berdasarkan bukti.

Hasil harus ringkas, dapat ditindaklanjuti, memiliki sumber/bukti, dan tidak mengulang isi dokumen otoritatif secara penuh.

## Batas perubahan dan biaya
- Stage 00 hanya boleh membaca source/config/runtime/user data; tidak mengubah source code, package dependencies, runtime configuration, database schema, atau data pengguna.
- Boleh membuat/memperbarui artefak perencanaan dan dokumentasi yang diperlukan.
- Jangan melakukan commit, push, pull request, merge, atau deployment.
- Jangan menyentuh `main`.
- Jangan menggunakan paid service, paid model/API, billing, upgrade, atau resource yang menimbulkan biaya.
- Jangan melakukan OAuth/app registration atau tindakan eksternal yang mengubah akun/akses.
- Jangan menyalin secrets ke laporan, chat, atau repository.

## Verifikasi dan format laporan
Untuk setiap perintah, catat command, alasan, dan hasil. Jika tidak dijalankan, tulis **Not Run** beserta alasannya. Bedakan:
- Verified — didukung bukti langsung.
- Observed — terlihat tetapi belum diuji penuh.
- Inferred — kesimpulan dari bukti yang tersedia.
- Unknown / Not Verified — belum dapat dipastikan.
- Blocked — terhalang kondisi tertentu.

Akhiri dengan:
1. Ringkasan kondisi repository dan Freebuff.
2. Artefak yang dibuat/diubah.
3. Hasil pemeriksaan dan pengujian (termasuk Not Run).
4. Dependency graph dan rekomendasi Stage 01.
5. Keputusan Owner yang benar-benar diperlukan, dengan opsi dan rekomendasi singkat.
6. Risiko, blocker, dan hal yang belum diverifikasi.
7. Checkpoint/handoff agar pekerjaan dapat dilanjutkan tanpa mengulang analisis.

Jangan memulai Stage 01 secara otomatis. Stage 00 selesai ketika deliverables dan bukti di atas tersedia; pekerjaan teknis berikutnya menggunakan prompt Stage 01 tersendiri.
