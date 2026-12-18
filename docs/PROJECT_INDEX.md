INDEKS PROYEK (PROJECT INDEX)

1. IKHTISAR PROYEK

Repository ini berisi visi produk, persyaratan, arsitektur teknis, spesifikasi UI/UX, instruksi pengembangan, AI Skills, dokumentasi quality assurance, checkpoint, dan dokumentasi rilis proyek.

Posisi Produk:

A Unified Workspace for Writing, Coding, and AI-Powered Work.

Filosofi Produk:

AI-First Workspace, Professional Editor.

Filosofi Bisnis:

Free First, BYOK Enabled, Community Supported.

Produk ini menggabungkan tiga lingkungan utama:

1. Professional Notepad.
2. Professional Code Editor.
3. AI Workspace: Assistant, Editor, dan Agent.

AI membantu pengguna, tetapi tidak mengambil alih kendali atas pekerjaan mereka.

Notepad dan Code Editor harus tetap dapat digunakan secara mandiri tanpa AI.

⸻

2. OTORITAS DOKUMENTASI

Gunakan urutan otoritas berikut ketika menafsirkan dokumentasi proyek:

1. Keputusan Product Owner yang eksplisit dan masih berlaku.
2. Product Vision & Strategy yang telah disetujui.
3. Product Requirements Document (PRD) yang telah disetujui.
4. Technical Architecture yang telah disetujui.
5. UI/UX Specification yang telah disetujui.
6. Development Master Prompt yang telah disetujui.
7. Development Stage Prompts yang telah disetujui.
8. Task Prompts yang telah disetujui.
9. Dokumentasi operasional pendukung.

Keputusan Owner yang eksplisit, masih berlaku, dan telah disetujui, yang secara sengaja memperbarui keputusan sebelumnya, harus dihormati dan dicerminkan dalam dokumen yang terdampak.

PROJECT_INDEX.md dan AI_ONBOARDING.md merupakan referensi navigasi dan alur kerja. Keduanya tidak mengesampingkan dokumen proyek otoritatif atau keputusan eksplisit Owner.

Jika ditemukan konflik:

* Identifikasi dokumen dan bagian yang saling bertentangan.
* Ikuti keputusan yang telah disetujui dan memiliki otoritas lebih tinggi serta berlaku.
* Jangan mengubah persyaratan yang telah disetujui secara diam-diam.
* Catat perbedaan tersebut.
* Minta klarifikasi Owner apabila diperlukan.
* Perbarui dokumen yang terdampak setelah memperoleh persetujuan.

⸻

3. DOKUMENTASI INTI PROYEK

Tabel berikut mengidentifikasi dokumen proyek kanonis.

Dokumen	Path Kanonis	Versi	Status
Product Vision & Strategy	docs/01-product-vision/Product_Vision_Strategy.md	1.4	Under Review
Product Requirements Document	docs/02-product-requirements/PRD_Final.md	1.3	Under Review
Technical Architecture	docs/03-technical-architecture/Technical_Architecture_Final.md	1.2	Approved
UI/UX Specification	docs/04-ui-ux/UI_UX_Specification_Final.md	1.2	Approved
Development Master Prompt	docs/05-development/DEVELOPMENT_MASTER_PROMPT.md	1.2	Under Review

PROJECT_INDEX.md merupakan pusat pencatatan versi dan status dokumen proyek.

Versi dan status dalam tabel ini harus mencerminkan kondisi dokumen serta persetujuan Owner yang sebenarnya.

Dokumen yang telah dibaca oleh Owner dan kemudian di-commit sendiri oleh Owner ke repository dianggap telah disetujui (Approved).

Git commit yang dilakukan tanpa pembacaan dan persetujuan Owner tidak otomatis menjadikan dokumen berstatus Approved.

Jangan menambahkan metadata administratif ke dalam isi dokumen hanya untuk mencatat versi atau status. Pencatatan tersebut dilakukan melalui PROJECT_INDEX.md.

⸻

4. DOKUMENTASI PENDUKUNG

Dokumen atau Folder	Path Kanonis	Tujuan	Status
AI Skills Library	docs/06-ai-skills/	Kumpulan skill AI Agent yang dapat digunakan kembali dan instruksi khusus	To be developed
Quality Assurance	docs/07-quality-assurance/	Strategi QA, matriks pengujian, keamanan, dan acceptance criteria	Maintained
Checkpoints	docs/08-checkpoints/	Kondisi proyek persisten, kemajuan, masalah, dan handoff	Maintained
Release Documentation	docs/09-release/	Strategi rilis, checklist, deployment, rollback, dan release gates	Maintained
Development Stage Prompts	docs/05-development/stages/	Rancangan tahapan implementasi; seluruh prompt masih draft dan belum boleh dieksekusi	Draft — Pending Owner Approval
AI Onboarding	docs/AI_ONBOARDING.md	Panduan onboarding AI Agent dan alur kerja pengembangan	Operational reference
Project Index	docs/PROJECT_INDEX.md	Navigasi dokumentasi, versi, status, otoritas, dan indeks proyek	Operational reference

File placeholder di dalam folder dokumentasi yang belum selesai tidak berarti dokumentasi terkait telah diselesaikan.

⸻

5. DOKUMENTASI ROOT REPOSITORY

File	Tujuan
README.md	Pengantar utama repository
docs/PROJECT_INDEX.md	Indeks dokumentasi, versi, status, otoritas, dan navigasi
docs/AI_ONBOARDING.md	Onboarding AI Agent, alur kerja, dan aturan operasional

AI Agent harus menggunakan file-file ini untuk memahami repository sebelum memulai tugas.

⸻

6. HUBUNGAN DOKUMENTASI DAN NAVIGASI TUGAS

Gunakan pemetaan berikut untuk mengidentifikasi dokumen utama yang relevan dengan suatu tugas.

Tugas atau Aktivitas	Dokumen Utama
Visi produk dan arah strategis	Product Vision & Strategy
Filosofi bisnis dan kebijakan biaya	Product Vision & Strategy, PRD
Fitur dan persyaratan produk	PRD
Kriteria penerimaan dan perilaku produk	PRD
Implementasi teknis dan arsitektur	Technical Architecture
Technology stack dan struktur sistem	Technical Architecture
Database, API, storage, dan sinkronisasi	Technical Architecture, PRD
Perilaku antarmuka dan interaksi	UI/UX Specification
Pengalaman responsif dan mobile	UI/UX Specification
Alur kerja pengembangan dan standar coding	Development Master Prompt
Perencanaan tahapan pengembangan	Development Stage Prompts
Instruksi implementasi khusus	Task Prompts
Penyiapan dan onboarding AI Agent	AI Onboarding, Project Index
AI coding dan alur kerja khusus	AI Skills Library
Pengujian dan validasi kualitas	PRD, Technical Architecture, dokumentasi QA
Pelacakan error dan hambatan	Dokumentasi Checkpoint
Pemulihan sesi dan handoff	Dokumentasi Checkpoint, AI Onboarding
Deployment dan rilis	Technical Architecture, Release Documentation
Persyaratan produk, teknis, dan UI/UX	PRD, Technical Architecture, UI/UX Specification

AI Agent harus membaca dokumen dan bagian yang relevan, termasuk dependensi yang diperlukan, bukan secara otomatis membaca seluruh dokumen proyek.

⸻

7. FILE CHECKPOINT KANONIS

Direktori checkpoint kanonis adalah:

docs/08-checkpoints/

Gunakan nama file berikut secara konsisten:

File	Tujuan
PROJECT_STATE.md	Kondisi proyek, konteks, dan kondisi penting saat ini
ARCHITECTURE.md	Referensi arsitektur saat ini dan keputusan arsitektur yang relevan
IMPLEMENTATION_STATUS.md	Kemajuan implementasi dan komponen yang telah diselesaikan
TASK_LOG.md	Riwayat aktivitas pengembangan dan tugas yang telah diselesaikan
KNOWN_ISSUES.md	Bug, hambatan, risiko, dan masalah yang belum terselesaikan
NEXT_TASK.md	Tugas langsung berikutnya beserta persyaratannya
CHANGELOG.md	Catatan perubahan penting proyek
HANDOFF.md	Pemindahan konteks antarsesi pengembangan atau antar-AI Agent

Nama-nama file tersebut bersifat kanonis dan harus digunakan oleh instruksi pengembangan serta dokumentasi checkpoint yang baru.

File checkpoint harus diperbarui ketika terjadi perubahan yang berarti.

Jangan menduplikasi seluruh dokumen otoritatif ke dalam file checkpoint. Cukup rujuk dokumen dan bagian yang relevan.

⸻

8. PRINSIP PENGEMBANGAN

Seluruh aktivitas pengembangan harus mengikuti prinsip-prinsip berikut:

1. Mempertahankan keputusan Product Owner yang telah disetujui.
2. Mengikuti persyaratan produk dan arsitektur teknis yang telah disetujui.
3. Mempertahankan alur kerja Local-First dan kemampuan offline.
4. Melindungi data pengguna dan perubahan yang belum disinkronkan.
5. Menghindari penimpaan data secara diam-diam.
6. Mempertahankan arsitektur yang portabel dan vendor-neutral.
7. Memisahkan Built-in AI, BYOK, dan Development AI.
8. Melindungi kredensial BYOK pengguna.
9. Tidak memperkenalkan layanan berbayar otomatis, sistem berlangganan, atau penagihan.
10. Tidak memperkenalkan layanan Development AI berbayar tanpa persetujuan eksplisit Owner.
11. Tidak menerapkan pembatasan Free-First Development AI terhadap pemilihan provider Product AI.
12. Mempertahankan keamanan, privasi, dan integritas data.
13. Mempertahankan dokumentasi yang lengkap dan akurat.
14. Menggunakan alur kerja pengembangan yang efisien dalam penggunaan konteks, permintaan, dan token.
15. Memverifikasi implementasi dan hasil pengujian sebelum menyatakan tugas selesai.
16. Memelihara checkpoint persisten dan handoff yang jelas.

⸻

9. PEMISAHAN DEVELOPMENT AI DAN PRODUCT AI

Development AI dan Product AI merupakan konteks yang terpisah.

Development AI:

* Digunakan untuk membangun, menguji, memelihara, dan meningkatkan produk.
* Memprioritaskan API dan model gratis yang sesuai.
* Mengikuti target biaya Rp0 untuk Development AI dan infrastruktur pengembangan.
* Memerlukan persetujuan eksplisit Owner sebelum penggunaan berbayar.
* Tidak boleh menggunakan kembali kredensial atau konteks penggunaan Product AI.

Product AI:

Terdiri dari Built-in AI dan BYOK.

* Built-in AI dikendalikan oleh Owner.
* BYOK dikonfigurasi dan dikendalikan oleh masing-masing pengguna.
* Pemilihan provider dan model Product AI mengikuti preferensi pengguna serta kontrol sistem yang berlaku.
* Pengguna dapat memilih provider dan model gratis maupun berbayar.
* Penggunaan berbayar memerlukan informasi biaya yang transparan dan persetujuan eksplisit.
* Tidak diperbolehkan melakukan fallback berbayar secara otomatis.

Kebijakan Free-First Development AI tidak membatasi pilihan provider atau model Product AI.

⸻

10. ATURAN PEMELIHARAAN DOKUMENTASI

Setiap kali dokumen penting dibuat atau direvisi:

1. Gunakan nama file kanonis.
2. Pertahankan isi dokumen agar hanya memuat judul dan konten substantif. Jangan menambahkan metadata administratif seperti nomor versi, status persetujuan, tanggal pembaruan, riwayat revisi, atau informasi administratif sejenis.
3. Perbarui PROJECT_INDEX.md apabila path, versi, status, atau peran dokumen berubah.
4. Tinjau dependensi antardokumen yang relevan.
5. Pertahankan keputusan yang telah disetujui.
6. Pastikan persetujuan Owner tercermin dalam status dokumen pada PROJECT_INDEX.md.
7. Jangan membuat dokumen duplikat apabila dokumen kanonis yang sudah ada seharusnya diperbarui.
8. Pertahankan versi sebelumnya melalui Git history.
9. Tandai dokumen yang telah digantikan sebagai Superseded jika berlaku.

Nomor versi dicatat pada PROJECT_INDEX.md, bukan pada nama file kanonis atau isi dokumen.

Status dokumen juga dicatat pada PROJECT_INDEX.md, bukan sebagai metadata administratif di dalam dokumen.

⸻

11. PENGGUNAAN DOKUMENTASI YANG EFISIEN DALAM PENGGUNAAN KONTEKS

Proyek ini mempertahankan dokumentasi lengkap sekaligus menghindari konsumsi konteks yang tidak diperlukan.

AI Agent dan developer wajib:

* Memeriksa indeks ini sebelum memilih dokumentasi.
* Menggunakan AI Onboarding untuk memahami alur kerja pengembangan.
* Hanya membaca dokumen dan bagian yang relevan.
* Menyertakan dependensi yang secara material memengaruhi tugas.
* Menggunakan kembali temuan dan hasil pengujian sebelumnya yang telah diverifikasi.
* Menghindari analisis, pemanggilan tool, dan permintaan API yang berulang.
* Memelihara checkpoint dan handoff.
* Memperbarui dokumentasi ketika implementasi atau keputusan yang telah disetujui berubah.

Efisiensi tidak boleh mengorbankan persyaratan produk, keamanan, integritas data, pengujian, atau kualitas implementasi.

⸻

12. STATUS DOKUMEN DAN KONTROL VERSI

Status berikut digunakan:

Status	Arti
Draft	Masih dalam proses penyusunan
Under Review	Menunggu peninjauan Owner
Approved	Telah disetujui Owner
Superseded	Telah digantikan oleh versi lebih baru yang telah disetujui
Archived	Dipertahankan sebagai referensi historis

Dokumen yang telah dibaca oleh Owner dan kemudian di-commit sendiri oleh Owner ke repository dianggap Approved.

Commit yang dilakukan tanpa pembacaan dan persetujuan Owner tidak otomatis menjadikan dokumen Approved.

Project Index harus diperbarui setelah revisi dokumen disetujui.

Versi dan status dokumen dicatat pada Project Index. Jangan mewajibkan metadata administratif di dalam isi dokumen.

⸻

13. PRINSIP AKHIR PEMELIHARAAN INDEKS

File ini merupakan referensi navigasi utama untuk dokumentasi proyek.

Tujuannya adalah membantu developer dan AI Agent menemukan informasi yang benar secara efisien, memahami otoritas dokumen, serta menghindari pembacaan yang tidak diperlukan dan pekerjaan duplikat.

File ini harus selalu selaras dengan kondisi repository yang sebenarnya.

File ini tidak boleh menjadi sumber persyaratan produk yang berdiri sendiri atau mengesampingkan keputusan Owner yang telah disetujui.

⸻

14. STANDAR EFISIENSI PENGEMBANGAN

Standar kanonis: docs/05-development/DEVELOPMENT_EFFICIENCY_STANDARD.md. Development AI wajib menerapkan Context Budget (panduan, bukan hard cap), Dependency-aware Reading, Change-based Context, Compact Handoff, Model Routing berbasis kompleksitas/risiko, dan Request Efficiency. Perluas konteks dan tes bila dibutuhkan untuk keamanan/kebenaran; jangan menghemat token dengan mengurangi kualitas atau security tests.

15. DOKUMEN PENDUKUNG KANONIS
Development: docs/05-development/DEVELOPMENT_EFFICIENCY_STANDARD.md; docs/05-development/stages/README.md; STAGE_00_FOUNDATION_AND_DECISIONS.md; STAGE_01_PLATFORM_FOUNDATION.md; STAGE_02_EDITORS.md; STAGE_03_E2EE.md; STAGE_04_REALTIME_SYNC.md; STAGE_05_BASIC_COLLABORATION.md; STAGE_06_EXTERNAL_STORAGE.md; STAGE_07_AI_WORKSPACE.md; STAGE_08_ADMIN_QA_RELEASE.md. Semua Stage Prompts berstatus Draft — Pending Owner Approval dan tidak boleh dieksekusi sampai prompt terkait disetujui secara eksplisit.
AI Skills: docs/06-ai-skills/AI_SKILLS_STANDARD.md; docs/06-ai-skills/AI_SKILLS_TEMPLATE.md.
QA: docs/07-quality-assurance/QA_STRATEGY.md; TEST_MATRIX.md; SECURITY_TEST_PLAN.md; ACCEPTANCE_CRITERIA.md.
Checkpoints: PROJECT_STATE.md; ARCHITECTURE.md; IMPLEMENTATION_STATUS.md; TASK_LOG.md; KNOWN_ISSUES.md; NEXT_TASK.md; CHANGELOG.md; HANDOFF.md di docs/08-checkpoints/.
Release: RELEASE_STRATEGY.md; RELEASE_CHECKLIST.md; DEPLOYMENT_GUIDE.md; ROLLBACK_PLAN.md; RELEASE_GATES.md di docs/09-release/.