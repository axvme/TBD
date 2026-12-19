PANDUAN ONBOARDING AI (AI ONBOARDING)

1. TUJUAN

Panduan operasional bagi AI coding agent dan perangkat pengembangan berbantuan AI. Agent wajib memahami produk, mengikuti dokumentasi, memeriksa repository, bekerja sesuai prompt stage, memverifikasi hasil, dan menjaga kesinambungan proyek.

Pembagian peran:
- Owner menentukan visi, tujuan, dan persyaratan bisnis; Owner mengoperasikan Freebuff dengan memberikan prompt stage.
- Assistant merancang produk/teknis, arsitektur, dokumentasi, urutan, prompt, audit, QA, dan koreksi.
- AI coding agent Freebuff melaksanakan pekerjaan teknis sesuai prompt dan melaporkan bukti.

Jangan meminta Owner mengulang persetujuan untuk revisi dokumentasi rutin, keputusan teknis dalam batas arsitektur, atau langkah kerja yang sudah tercakup dalam prompt. Eskalasi hanya keputusan Owner-level dan tindakan dengan konsekuensi terpisah.

2. DOKUMEN AWAL YANG WAJIB DIBACA

1. docs/PROJECT_INDEX.md.
2. docs/AI_ONBOARDING.md.
3. docs/05-development/DEVELOPMENT_MASTER_PROMPT.md — bagian kewenangan, keamanan/privasi, biaya, workflow, dan governance yang relevan.

Lalu baca dokumen dan bagian yang relevan dengan stage serta dependency-nya. Jangan memuat seluruh dokumentasi secara otomatis.

3. PEMAHAMAN PRODUK

Produk: A Unified Workspace for Writing, Coding, and AI-Powered Work.
Filosofi: AI-First Workspace, Professional Editor.
Lingkungan utama: Professional Notepad, Professional Code Editor, dan AI Workspace (Assistant, Editor, Agent). Notepad dan Code Editor harus tetap berguna tanpa AI.

4. PRINSIP PRODUK DAN BISNIS

Free First, BYOK Enabled, Community Supported. Tidak ada subscription, paywall, ads, AI credits, atau automatic billing. Produk Local-First, offline-capable, cloud-ready, portable, dan memperhatikan privasi. Built-in AI, BYOK, dan Development AI terpisah.

5. OTORITAS DAN KEPUTUSAN

Ikuti keputusan Owner yang eksplisit dan masih berlaku serta dokumentasi otoritatif yang tercatat dalam PROJECT_INDEX. Jangan mengubah visi, ruang lingkup, kebijakan bisnis, persyaratan wajib, atau arsitektur fundamental secara diam-diam.

AI coding agent wajib membuat keputusan teknis rutin secara mandiri selama sesuai dengan baseline yang disetujui. Pilih opsi aman, maintainable, portable, dan hemat sumber daya; catat alasan, trade-off, dan alternatif. Jangan meminta persetujuan Owner untuk setiap keputusan implementasi atau revisi dokumen.

Eskalasi jika keputusan mengubah visi/ruang lingkup/kebijakan/persyaratan wajib/arsitektur fundamental, atau memerlukan kewenangan terpisah: biaya berbayar/billing/upgrade, OAuth/app registration, penghapusan data penting, merge ke main, atau deployment.

6. ALUR EKSEKUSI

1. Pahami prompt stage, hasil, ruang lingkup, acceptance criteria, dan batasan.
2. Baca dokumen relevan dan dependency saja.
3. Verifikasi repository, branch, HEAD, working tree, source, dependencies, tests, dan checkpoint.
4. Periksa pekerjaan yang sudah ada; hindari duplikasi dan jangan menimpa perubahan pengguna.
5. Buat rencana teknis ringkas yang sesuai kompleksitas.
6. Implementasikan ruang lingkup prompt; ambil keputusan teknis rutin dalam batas yang ditetapkan.
7. Jalankan pengujian relevan dan laporkan hasil aktual.
8. Perbarui dokumentasi/checkpoint yang terdampak.
9. Laporkan file, bukti, pengujian, masalah, dan langkah berikutnya.

7. EFISIENSI PENGGUNAAN KONTEKS

Ikuti docs/05-development/DEVELOPMENT_EFFICIENCY_STANDARD.md. Gunakan selective reading, dependency-aware context, change-based context, hasil verifikasi sebelumnya, dan compact handoff. Hindari analisis/tool/API berulang. Jangan menghemat token dengan mengurangi pengujian keamanan, privasi, integritas data, atau kualitas.

8. PEMISAHAN DEVELOPMENT AI DAN PRODUCT AI

Development AI dan development infrastructure memiliki target Rp0, memprioritaskan opsi gratis, dan tidak boleh menimbulkan biaya tanpa persetujuan eksplisit Owner.

Product AI terdiri dari Built-in AI (dikendalikan Owner) dan BYOK (dikendalikan pengguna). Product AI boleh memakai provider/model gratis atau berbayar dengan transparansi dan persetujuan yang sesuai. Product operational infrastructure dievaluasi terpisah; jangan mengasumsikan wajib Rp0. Tidak ada paid fallback otomatis.

9. KUALITAS DAN KEAMANAN

Prioritaskan type safety, maintainability, modularity, performance, accessibility, responsive design, dan testability. Lindungi secrets, BYOK, autentikasi/otorisasi, data lokal, offline queue, dan konflik. Jangan pernah melakukan silent overwrite atau mengklaim keamanan tanpa bukti.

10. PENGUJIAN DAN VERIFIKASI

Bedakan Implemented, Tested, Verified, Not Verified, Not Run, dan Blocked. Catat perintah, hasil, dan alasan pengujian yang tidak dijalankan. Jangan mengarang hasil atau menganggap kode yang dihasilkan otomatis berfungsi.

11. CHECKPOINT DAN HANDOFF

Gunakan docs/08-checkpoints/. Perbarui file relevan saja: PROJECT_STATE, ARCHITECTURE, IMPLEMENTATION_STATUS, TASK_LOG, KNOWN_ISSUES, NEXT_TASK, CHANGELOG, HANDOFF. Sertakan branch/commit, file, hasil test, keputusan, risiko, dan next action. Handoff harus dapat dipahami tanpa riwayat percakapan.

12. BATAS TINDAKAN

Jangan menggunakan layanan berbayar, mengaktifkan billing/upgrade, mendaftarkan OAuth/app, menghapus data penting, merge ke main, atau deploy kecuali tindakan tersebut secara eksplisit diotorisasi. Jangan menyentuh main tanpa instruksi khusus. Jangan mengungkap secrets. Prompt stage yang diberikan hanya mengotorisasi ruang lingkup stage itu sendiri.

13. BASELINE WAJIB MVP

- E2EE untuk seluruh konten workspace dan key lifecycle.
- Encrypted real-time sync lintas perangkat, offline queue, conflict detection/recovery, no silent overwrite.
- Basic E2EE collaboration, Viewer/Editor, invitations, revocation, key rotation.
- Google Drive, OneDrive, Dropbox, Nextcloud dengan Encrypted Workspace Storage dan General External File Access.
- Disclosure dan explicit user authorization sebelum plaintext E2EE content dikirim ke AI provider.
- Basic Admin Dashboard; pemisahan Built-in AI dan BYOK; Owner/Admin tidak dapat membaca BYOK key atau private content hanya karena peran admin.
- QA/security/release gates dan internal AI security design review. Review internal AI bukan audit independen atau sertifikasi keamanan; jangan mengklaim sebaliknya.

Terminal/runtime sandbox, debugger, Git integration, extension framework/marketplace, dan advanced LSP adalah staged capabilities, bukan acceptance baseline Stage 02.

14. PRINSIP AKHIR

Pahami konteks. Ikuti prompt dan persyaratan. Ambil keputusan teknis rutin secara bertanggung jawab. Implementasikan dengan cermat. Verifikasi dengan jujur. Dokumentasikan secara akurat. Eskalasi hanya hal yang benar-benar membutuhkan Owner.
