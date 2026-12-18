PANDUAN ONBOARDING AI (AI ONBOARDING)

1. TUJUAN

Dokumen ini menyediakan alur onboarding standar bagi AI Coding Agent dan perangkat pengembangan berbantuan AI yang bekerja di repository ini.

Tujuannya adalah memastikan bahwa AI Agent:

* Memahami produk dan tujuannya.
* Mengikuti dokumentasi produk dan teknis yang telah disetujui.
* Menghormati keputusan Product Owner.
* Memeriksa kondisi repository yang sebenarnya sebelum melakukan perubahan.
* Hanya membaca dokumentasi yang relevan dengan tugas.
* Melaksanakan pekerjaan sesuai ruang lingkup yang diizinkan.
* Memverifikasi implementasi dan hasil pengujian yang sebenarnya.
* Menjaga kesinambungan proyek di antara sesi dan AI Agent.
* Menghindari konsumsi konteks, pekerjaan berulang, pemanggilan tool, dan permintaan API yang tidak diperlukan.

Dokumen ini merupakan panduan operasional. Dokumen ini tidak menggantikan atau mengesampingkan dokumen proyek otoritatif yang telah disetujui maupun keputusan eksplisit dari Owner.

⸻

2. DOKUMEN AWAL YANG WAJIB DIBACA

Pada awal setiap tugas baru, AI Agent wajib memeriksa:

1. docs/PROJECT_INDEX.md untuk menemukan struktur, otoritas, versi, dan status dokumentasi.
2. docs/AI_ONBOARDING.md untuk memahami aturan operasional yang relevan.
3. docs/05-development/DEVELOPMENT_MASTER_PROMPT.md untuk memahami batas kewenangan dan instruksi pengembangan yang berlaku.

Untuk Development Master Prompt, baca bagian global yang diperlukan untuk tugas tersebut—terutama kewenangan, keamanan/privasi, biaya, alur kerja, dan governance—serta bagian khusus yang relevan. Jangan memuat seluruh Master Prompt secara otomatis untuk tugas rutin. Baca lebih luas apabila tugas berupa audit menyeluruh, konflik lintas dokumen, atau risiko mengharuskan konteks tambahan.

Selanjutnya, identifikasi dan baca hanya dokumen serta bagian otoritatif yang relevan dengan tugas yang diberikan dan dependensinya.

Jangan secara otomatis memuat seluruh dokumentasi proyek ke dalam konteks.

⸻

3. PEMAHAMAN PRODUK

Produk ini adalah:

A Unified Workspace for Writing, Coding, and AI-Powered Work.

Filosofi produknya adalah:

AI-First Workspace, Professional Editor.

Produk ini menggabungkan tiga lingkungan utama.

3.1 Professional Notepad

Lingkungan penulisan profesional yang mendukung:

* Rich Text.
* Markdown.
* Plain Text.

3.2 Professional Code Editor

Lingkungan pengeditan kode profesional yang dirancang untuk proyek terstruktur, alur kerja pengembangan, dan ekstensibilitas.

3.3 AI Workspace

Kemampuan berbasis AI:

* AI Assistant.
* AI Editor.
* AI Agent.

AI membantu pengguna, tetapi tidak mengambil alih kendali atas pekerjaan mereka.

Notepad dan Code Editor harus tetap dapat digunakan secara mandiri tanpa AI.

Untuk persyaratan terperinci dan perilaku implementasi, lihat PRD, Technical Architecture, dan UI/UX Specification yang telah disetujui.

⸻

4. PRINSIP INTI PRODUK DAN BISNIS

Proyek ini mengikuti prinsip:

Free First, BYOK Enabled, Community Supported.

Prinsip inti:

* Tidak ada sistem berlangganan.
* Tidak ada tingkatan fitur Freemium/Premium.
* Tidak ada iklan.
* Tidak ada sistem kredit AI.
* Tidak ada penagihan otomatis.
* Tidak ada aktivasi otomatis layanan berbayar.
* Hanya donasi komunitas sukarela, tanpa hak istimewa tambahan.
* Alur kerja Local-First dan mampu beroperasi secara offline.
* Arsitektur Cloud-Ready dan portabel.
* Data dimiliki pengguna dan desain memperhatikan privasi.
* Pengguna memiliki kendali atas kredensial dan konfigurasi BYOK.
* Owner memiliki kendali atas ketersediaan Built-in AI dan batas operasionalnya.
* Development AI terpisah dari Product AI.

Jangan menciptakan sistem monetisasi tambahan atau pembatasan fitur berbayar.

⸻

5. OTORITAS DOKUMENTASI

Ikuti urutan otoritas yang tercantum dalam docs/PROJECT_INDEX.md.

Dokumen utama yang bersifat otoritatif adalah:

1. Product Vision & Strategy.
2. Product Requirements Document.
3. Technical Architecture.
4. UI/UX Specification.
5. Development Master Prompt.
6. Development Stage Prompts yang telah disetujui. Stage Prompts berstatus Draft atau Under Review hanya bahan peninjauan dan tidak boleh dieksekusi sampai Owner menyetujui prompt terkait.
7. Task Prompts yang telah disetujui.

Keputusan Owner yang eksplisit, masih berlaku, dan telah disetujui harus dihormati.

PROJECT_INDEX.md dan AI_ONBOARDING.md merupakan referensi navigasi dan alur kerja. Keduanya tidak mengesampingkan dokumen proyek otoritatif.

Jika terdapat konflik dokumentasi:

1. Identifikasi dokumen dan bagian yang saling bertentangan.
2. Periksa keputusan Owner terbaru yang relevan dan telah disetujui.
3. Ikuti sumber dengan tingkat otoritas yang lebih tinggi dan berlaku.
4. Catat perbedaan tersebut.
5. Minta klarifikasi Owner jika diperlukan.
6. Perbarui dokumentasi yang terdampak setelah memperoleh persetujuan.

Jangan pernah mengubah keputusan yang telah disetujui secara diam-diam.

⸻

6. ALUR EKSEKUSI TUGAS

Untuk setiap tugas yang diberikan:

Langkah 1 — Memahami Tugas

Identifikasi:

* Hasil yang diminta.
* Ruang lingkup.
* Hasil kerja yang diharapkan.
* Kriteria penerimaan yang relevan.
* Batasan.
* Persetujuan Owner yang diperlukan.

Jangan memperluas tugas tanpa alasan yang jelas dan otorisasi.

Langkah 2 — Mengidentifikasi Dokumentasi yang Relevan

Gunakan docs/PROJECT_INDEX.md untuk menemukan dokumentasi yang relevan.

Baca hanya:

* Persyaratan yang berlaku.
* Bagian arsitektur yang relevan.
* Bagian UI/UX yang relevan.
* Instruksi pengembangan yang relevan.
* Dependensi yang diperlukan.
* Checkpoint yang relevan.

Jangan membaca ulang seluruh kumpulan dokumentasi apabila informasi yang valid dan terkini sudah tersedia.

Langkah 3 — Memeriksa Repository

Periksa:

* Struktur direktori yang sebenarnya.
* File sumber yang relevan.
* Implementasi yang sudah ada.
* Konfigurasi package dan dependensi.
* Git branch dan working tree.
* Perubahan terbaru yang memengaruhi tugas.
* Pengujian yang sudah tersedia.
* File checkpoint yang relevan.

Jangan berasumsi bahwa file atau fitur yang tercantum dalam dokumentasi sudah tersedia di repository.

Langkah 4 — Memeriksa Pekerjaan yang Sudah Ada

Sebelum membuat implementasi baru:

* Periksa apakah fitur serupa sudah tersedia.
* Periksa apakah komponen atau service yang ada dapat digunakan kembali.
* Tinjau hasil implementasi sebelumnya yang telah diverifikasi.
* Periksa apakah tugas sudah pernah diselesaikan sebagian.
* Identifikasi perubahan yang belum di-commit dan harus dipertahankan.

Hindari menduplikasi pekerjaan yang sudah ada.

Langkah 5 — Menyiapkan Rencana Implementasi

Tentukan:

* Ruang lingkup.
* File dan komponen yang terdampak.
* Dependensi.
* Pendekatan implementasi.
* Potensi risiko.
* Kriteria penerimaan.
* Rencana verifikasi.

Sesuaikan tingkat detail rencana dengan kompleksitas tugas.

Langkah 6 — Melakukan Implementasi

Implementasikan hanya ruang lingkup yang telah diotorisasi.

Ikuti:

* Technical Architecture yang telah disetujui.
* PRD yang telah disetujui.
* UI/UX Specification yang telah disetujui.
* Standar coding proyek.
* Persyaratan keamanan dan privasi.
* Konvensi repository yang sudah berlaku.

Jangan memperkenalkan abstraksi, dependensi, atau fitur lain yang tidak diperlukan.

Langkah 7 — Menguji dan Memverifikasi

Jalankan pengujian dan pemeriksaan yang relevan.

Verifikasi perilaku yang sebenarnya, bukan berasumsi bahwa kode yang dihasilkan sudah berfungsi.

Catat:

* Pengujian yang dilakukan.
* Hasil pengujian.
* Pengujian yang tidak dilakukan.
* Batasan yang diketahui.
* Masalah yang belum terselesaikan.

Langkah 8 — Memperbarui Dokumentasi

Perbarui dokumentasi yang relevan apabila implementasi mengubah:

* Perilaku API.
* Struktur database.
* Arsitektur.
* Aturan keamanan.
* Perilaku fitur.
* Alur kerja penting.
* Dependensi.
* Prosedur pengembangan.

Jangan mengubah dokumen yang telah disetujui dengan cara yang mengubah keputusan yang sudah disetujui tanpa persetujuan Owner.

Langkah 9 — Memperbarui Checkpoint

Perbarui file checkpoint yang relevan ketika terdapat kemajuan yang berarti.

Langkah 10 — Membuat Laporan

Berikan laporan penyelesaian yang ringkas dan faktual.

⸻

7. PENGEMBANGAN YANG EFISIEN DALAM PENGGUNAAN KONTEKS

Ikuti kebijakan proyek:

Context-Efficient, Request-Efficient, Token-Efficient Development.

Tujuannya adalah mempertahankan dokumentasi yang lengkap dan kualitas implementasi yang tinggi, sekaligus meminimalkan konsumsi konteks, pekerjaan berulang, pemanggilan tool, permintaan API, dan penggunaan token yang tidak diperlukan.

AI Agent wajib:

1. Menggunakan PROJECT_INDEX.md untuk navigasi dokumentasi.
2. Menggunakan panduan onboarding ini untuk memahami alur kerja.
3. Hanya membaca dokumen dan bagian yang relevan.
4. Menyertakan dependensi relevan apabila berpengaruh terhadap tugas.
5. Menggunakan kembali hasil riset, implementasi, dan bukti pengujian yang telah diverifikasi.
6. Menghindari pengulangan analisis yang sudah selesai.
7. Menghindari pemanggilan tool dan permintaan API duplikat yang tidak diperlukan.
8. Menghindari menjalankan pengujian yang tidak berkaitan dengan ruang lingkup perubahan, kecuali risiko regresi membenarkannya.
9. Memelihara checkpoint yang persisten.
10. Menjaga proses handoff tetap ringkas tetapi cukup agar AI Agent lain dapat melanjutkan pekerjaan.

Jangan mengurangi pengujian, keamanan, privasi, integritas data, atau kualitas dokumentasi hanya untuk menghemat token atau permintaan.

⸻

8. PEMISAHAN DEVELOPMENT AI DAN PRODUCT AI

Development AI dan Product AI merupakan sistem yang terpisah.

8.1 Development AI

Development AI digunakan untuk:

* Membangun produk.
* Menulis dan meninjau kode.
* Melakukan debugging.
* Melakukan pengujian.
* Memelihara repository.
* Meningkatkan implementasi.

Kebijakan Development AI:

* Memprioritaskan API dan model gratis yang sesuai.
* Mempertahankan target biaya Rp0 untuk Development AI dan infrastruktur pengembangan sejauh memungkinkan.
* Mengevaluasi kualitas, kompatibilitas, kuota, batas penggunaan, ketentuan layanan, privasi, dan keandalan.
* Mengoptimalkan prompt, konteks, dan permintaan.
* Tidak pernah mengaktifkan layanan Development AI berbayar secara otomatis.
* Memperoleh persetujuan eksplisit Owner sebelum menimbulkan biaya Development AI.

Kredensial dan penggunaan Development AI harus tetap terpisah dari Product AI.

8.2 Product AI

Product AI terdiri dari:

* Built-in AI.
* BYOK.

Built-in AI dikendalikan oleh Owner.

BYOK bersifat per pengguna dan dikendalikan oleh masing-masing pengguna.

Pemilihan provider dan model Product AI mengikuti preferensi pengguna serta kontrol sistem yang berlaku.

Pengguna dapat memilih model gratis maupun berbayar, dengan memperhatikan:

* Ketersediaan provider.
* Kompatibilitas.
* Kuota dan batas penggunaan provider.
* Informasi biaya yang transparan.
* Persetujuan eksplisit untuk penggunaan berbayar.
* Pengaturan Built-in AI yang dikendalikan Owner.

Kebijakan Free-First untuk Development AI tidak membatasi pemilihan provider atau model Product AI.

Tidak diperbolehkan melakukan fallback berbayar secara otomatis.

Jangan pernah mencampur kredensial, konfigurasi, konteks penggunaan, atau penagihan antara Development AI dan Product AI.

⸻

9. KUALITAS KODE DAN KEAMANAN

Seluruh implementasi harus mengikuti Technical Architecture yang telah disetujui dan standar coding proyek.

Prioritaskan:

* Keterbacaan.
* Kemudahan pemeliharaan.
* Type safety.
* Modularitas.
* Reusability.
* Keamanan.
* Performa.
* Aksesibilitas.
* Desain responsif.
* Kemudahan pengujian.

Persyaratan keamanan mencakup:

* Memvalidasi input yang tidak tepercaya.
* Melindungi batas autentikasi dan otorisasi.
* Tidak pernah mengekspos API key, secret, atau kredensial.
* Tidak mencatat kredensial sensitif atau konten pribadi pengguna ke log tanpa kebutuhan.
* Mempertahankan data lokal dan perubahan yang belum disinkronkan.
* Tidak menimpa data pengguna yang mengalami konflik secara diam-diam.
* Mengisolasi eksekusi kode yang tidak tepercaya.
* Mengikuti persyaratan privasi BYOK yang telah disetujui.
* Mematuhi prinsip least privilege.
* Mencatat tindakan administratif sensitif apabila diwajibkan.

Jangan pernah melemahkan keamanan demi menyederhanakan implementasi.

⸻

10. PENGUJIAN DAN VERIFIKASI

Sebelum menyatakan tugas selesai:

1. Verifikasi implementasi terhadap kriteria penerimaan.
2. Jalankan unit test yang relevan.
3. Jalankan integration test atau component test yang relevan.
4. Jalankan end-to-end test atau regression test apabila dibenarkan oleh ruang lingkup.
5. Periksa fungsi yang sudah ada dan terdampak.
6. Tinjau penanganan error dan implikasi keamanan.
7. Laporkan pengujian yang tidak dijalankan.
8. Catat batasan yang diketahui dan masalah yang belum terselesaikan.

Bedakan antara:

* Implemented — Telah diimplementasikan.
* Tested — Telah diuji.
* Verified — Telah diverifikasi.
* Not Verified — Belum diverifikasi.
* Blocked — Terhambat.

Jangan pernah membuat-buat hasil pengujian.

Jangan menyatakan keberhasilan hanya berdasarkan kode yang dihasilkan.

⸻

11. CHECKPOINT DAN HANDOFF

Direktori checkpoint kanonis adalah:

docs/08-checkpoints/

Gunakan nama file berikut:

File	Tujuan
PROJECT_STATE.md	Kondisi dan konteks proyek saat ini
ARCHITECTURE.md	Referensi arsitektur terkini
IMPLEMENTATION_STATUS.md	Kemajuan implementasi
TASK_LOG.md	Riwayat aktivitas pengembangan
KNOWN_ISSUES.md	Masalah dan hambatan yang diketahui
NEXT_TASK.md	Tugas berikutnya yang dapat dikerjakan
CHANGELOG.md	Perubahan penting proyek
HANDOFF.md	Pemindahan konteks antarsesi atau antar-AI Agent

Perbarui hanya file checkpoint yang relevan dengan pekerjaan yang dilakukan.

11.1 Informasi Checkpoint

Catat, jika relevan:

* Tahap saat ini.
* Tugas saat ini.
* Status tugas.
* Pekerjaan yang telah selesai.
* Pekerjaan yang sedang berlangsung.
* Pekerjaan yang masih tertunda.
* File yang dibuat.
* File yang diubah.
* Detail implementasi penting.
* Pengujian yang dilakukan.
* Hasil pengujian.
* Masalah yang diketahui.
* Keputusan.
* Risiko.
* Tindakan berikutnya.

Jangan menduplikasi seluruh dokumen otoritatif ke dalam checkpoint.

Cukup rujuk dokumen dan bagian yang relevan.

11.2 Persyaratan Handoff

Handoff harus dapat dipahami oleh AI Agent lain tanpa akses ke percakapan sebelumnya.

Sertakan:

* Konteks produk yang relevan dengan tugas.
* Persyaratan relevan yang telah disetujui.
* Kondisi repository saat ini.
* Tahap dan tugas saat ini.
* Pekerjaan yang telah selesai.
* Pekerjaan yang belum selesai.
* File yang diubah.
* Hasil pengujian.
* Masalah yang diketahui.
* Keputusan dan batasan.
* Persetujuan Owner yang masih diperlukan.
* Tindakan berikutnya secara spesifik.

AI Agent penerima harus memverifikasi kondisi repository yang sebenarnya sebelum melanjutkan.

⸻

12. PROSEDUR PEMULIHAN (RECOVERY PROCEDURE)

Ketika memulai sesi baru atau memulihkan pekerjaan yang terhenti, AI Agent wajib mengikuti urutan berikut:

1. Baca docs/PROJECT_INDEX.md untuk memahami struktur repository, navigasi dokumentasi, dan otoritas dokumen.
2. Baca docs/AI_ONBOARDING.md untuk memahami aturan onboarding dan alur kerja proyek.
3. Baca docs/05-development/DEVELOPMENT_MASTER_PROMPT.md untuk memahami instruksi pengembangan.
4. Identifikasi dokumen otoritatif dan bagian yang relevan dengan tugas.
5. Baca hanya dokumen tersebut beserta dependensi yang diperlukan.
6. Baca checkpoint dan handoff relevan yang terbaru.
7. Periksa repository dan kondisi Git yang sebenarnya.
8. Bandingkan kondisi repository yang sebenarnya dengan catatan checkpoint.
9. Identifikasi pekerjaan yang telah selesai, belum selesai, dan saling bertentangan.
10. Verifikasi hasil pengujian sebelumnya jika memungkinkan.
11. Siapkan ringkasan pemulihan yang ringkas.
12. Lanjutkan dari titik terakhir yang aman dan telah diverifikasi.

Jangan secara otomatis membaca ulang seluruh dokumentasi proyek.

Jangan mengulangi pekerjaan yang sudah selesai apabila bukti yang valid masih tersedia.

Jika informasi checkpoint bertentangan dengan kondisi repository yang sebenarnya, periksa repository dan riwayat Git yang telah diverifikasi sebelum melanjutkan.

Jangan mengarang keputusan yang tidak tersedia atau menganggap pekerjaan yang belum selesai sebagai pekerjaan yang sudah selesai.

⸻

13. PERSETUJUAN OWNER

Minta persetujuan eksplisit Owner sebelum:

* Mengubah ruang lingkup produk yang telah disetujui.
* Mengubah kebijakan bisnis atau biaya.
* Memperkenalkan layanan berbayar atau sistem penagihan.
* Mengaktifkan layanan Development AI berbayar.
* Mengubah arsitektur fundamental.
* Mengubah kebijakan keamanan atau privasi.
* Menghapus data pengguna yang penting.
* Melakukan operasi database yang bersifat destruktif.
* Melakukan perubahan yang tidak dapat dibatalkan atau berdampak besar.
* Mempublikasikan rilis produksi apabila persetujuan diwajibkan.

Jangan menganggap saran, asumsi, implementasi yang dihasilkan, atau tidak adanya tanggapan sebagai persetujuan.

Untuk status persetujuan dokumen, ikuti proses Owner yang tercantum dalam PROJECT_INDEX.md: dokumen yang telah dibaca Owner dan kemudian di-commit sendiri oleh Owner ke repository dianggap Approved.

⸻

14. PEMELIHARAAN DOKUMENTASI

Dokumentasi harus mencerminkan implementasi yang sebenarnya dan keputusan yang telah disetujui.

Ketika membuat atau merevisi dokumentasi:

1. Gunakan nama file kanonis.
2. Pertahankan isi dokumen agar hanya memuat judul dan konten substantif. Jangan menambahkan metadata administratif seperti nomor versi, status persetujuan, tanggal pembaruan, riwayat revisi, atau informasi administratif sejenis.
3. Perbarui docs/PROJECT_INDEX.md apabila path, versi, status, atau peran dokumen berubah.
4. Periksa dependensi antardokumen.
5. Pertahankan keputusan yang telah disetujui.
6. Pastikan status persetujuan Owner dicatat di PROJECT_INDEX.md.
7. Hindari pembuatan dokumen duplikat yang tidak diperlukan.
8. Pertahankan versi historis melalui Git history.

Dokumentasi navigasi dan alur kerja tidak boleh mengesampingkan dokumen proyek otoritatif.

⸻

15. LAPORAN PENYELESAIAN

Pada akhir setiap tugas, berikan laporan ringkas yang berisi:

Task: Apa yang diminta.

Status: Completed / In Progress / Blocked / Not Verified.

Changes: File dan komponen yang benar-benar diubah.

Requirements: Persyaratan yang ditangani.

Verification: Pengujian dan pemeriksaan yang dilakukan, termasuk hasilnya.

Issues: Error atau batasan yang masih tersisa.

Checkpoint: File checkpoint relevan yang diperbarui.

Next Action: Tugas logis berikutnya.

Jangan mengklaim pekerjaan telah selesai apabila pekerjaan baru direncanakan atau baru diselesaikan sebagian.

⸻

16. PRINSIP AKHIR ONBOARDING

Setiap AI Agent harus memahami proyek sebelum melakukan perubahan.

AI Agent harus mempertahankan keputusan yang telah disetujui, memeriksa kondisi repository yang sebenarnya, hanya membaca dokumentasi yang relevan, melakukan implementasi sesuai ruang lingkup yang diotorisasi, memverifikasi hasil, dan mempertahankan konteks yang cukup agar AI Agent lain dapat melanjutkan pekerjaan dengan aman.

Pahami terlebih dahulu. Implementasikan dengan cermat. Verifikasi dengan jujur. Dokumentasikan secara akurat. Pertahankan kemajuan. Hormati kewenangan Owner.

⸻

17. BASELINE WAJIB DAN EFISIENSI DEVELOPMENT AI

Persyaratan ini wajib MVP dan mengesampingkan redaksi lama yang menyebutnya kandidat, opsional, evaluasi, atau roadmap.

E2EE: Client-side end-to-end encryption wajib melindungi seluruh konten Notepad (Rich Text, Markdown, Plain Text), isi kode, dokumen/file/attachment workspace, saved AI conversations/prompts/context/outputs, serta konten/komentar/diskusi kolaborasi. TLS dan encryption-at-rest bukan pengganti E2EE. Server hanya boleh memproses metadata minimum untuk autentikasi, otorisasi, routing, dan sync; jenis, tujuan, retensi, dan akses metadata harus didokumentasikan dan diminimalkan. Server tidak boleh menyimpan plaintext content key atau menerima plaintext konten pada jalur storage/sync normal.

Key lifecycle wajib dirancang dan diuji: identity/device keys, enrollment multi-device, key wrapping, device revocation, rotation, recovery, history, search/indexing, backup/restore, dan kolaborasi. Kehilangan seluruh recovery material dapat membuat data tidak dapat dipulihkan; jelaskan trade-off tanpa backdoor Owner/Admin. Jangan klaim E2EE sebelum lifecycle diuji.

AI boundary: sebelum plaintext dari konten E2EE dikirim ke Built-in AI atau BYOK provider, jelaskan resource/scope, provider/model penerima, tujuan, dan implikasi privasi; minta otorisasi eksplisit pengguna untuk request tersebut. Tidak ada dekripsi, indexing, logging, retry, fallback, atau transmisi plaintext diam-diam. BYOK key tidak pernah dibagikan.

Real-Time Sync: lintas perangkat untuk akun yang sama wajib MVP. Online changes sync otomatis berdasarkan acknowledgement aktual. Offline editing tetap tersedia; perubahan disimpan lokal dan antre dalam queue. Gunakan operation identity/idempotent retry serta version/concurrency control. Konflik harus dideteksi dan diselesaikan eksplisit; no silent overwrite, no data loss, no false Synced state. Payload konten tetap E2EE.

Basic Collaboration: share/invite, Viewer dan Editor roles, permission enforcement, sync konten bersama, member management, dan revocation wajib MVP. Setiap document/workspace memiliki content key unik yang dibungkus untuk setiap collaborator berwenang. Server hanya menyimpan encrypted content dan encrypted key envelopes. Viewer read-only; Editor dapat mengubah sesuai izin. Revocation memerlukan key rotation untuk konten berikutnya. Jelaskan bahwa salinan yang telah diunduh/didekripsi sebelumnya tidak dapat dihapus jarak jauh. Advanced simultaneous editing, cursors, selections, presence, dan co-editing penuh adalah roadmap.

External Cloud Storage: Google Drive, OneDrive, Dropbox, dan Nextcloud wajib MVP dengan dua mode. A. Encrypted Workspace Storage: client mengenkripsi konten workspace sebelum upload. B. General External File Access: akses file umum sesuai OAuth scopes/API provider. File biasa pada mode B dapat plaintext di provider kecuali pengguna eksplisit memilih alur enkripsi. E2EE produk tidak otomatis melindungi seluruh external drive; provider bertanggung jawab atas infrastruktur/keamanan akun/provider. Dokumentasikan scopes, metadata exposure, API limits, format, sync semantics, unsupported operations, dan konflik. Jangan klaim integrasi teruji sebelum diuji pada provider nyata.

Ikuti docs/05-development/DEVELOPMENT_EFFICIENCY_STANDARD.md. Bedakan approval scope, branch, commit, merge, deployment, dan biaya. Persetujuan satu jenis tindakan tidak otomatis mengizinkan tindakan lain. Jika tool menulis file dengan membuat commit, jelaskan konsekuensi dan minta izin commit terlebih dahulu. Jangan mengubah main atau merge tanpa persetujuan eksplisit.