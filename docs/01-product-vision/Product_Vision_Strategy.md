PRODUCT VISION & STRATEGY

1. RINGKASAN EKSEKUTIF

Produk ini dirancang sebagai workspace profesional terpadu yang menggabungkan kemampuan menulis, mengelola dokumen, pemrograman, pengembangan proyek, dan kecerdasan buatan dalam satu lingkungan kerja.

Produk memiliki dua alat utama:

1. Professional Notepad — aplikasi pencatatan dan pengolahan dokumen profesional dengan dukungan Rich Text, Markdown, dan Plain Text.
2. Professional Code Editor — lingkungan pengembangan kode dengan kemampuan setara IDE profesional.

Kedua alat tersebut didukung oleh satu lingkungan AI terpadu yang memiliki tiga tingkatan kemampuan:

* AI Assistant — membantu pengguna memperoleh informasi, memahami konten, dan menyelesaikan masalah.
* AI Editor — membantu membuat, mengedit, memperbaiki, dan mengoptimalkan dokumen maupun kode.
* AI Agent — membantu menjalankan pekerjaan bertahap, mengelola file, menjalankan perintah, dan melakukan pengujian sesuai izin pengguna.

Produk menerapkan filosofi AI-First Workspace, Professional Editor. AI menjadi lapisan kecerdasan yang membantu pekerjaan, tetapi Notepad dan Code Editor tetap menjadi alat profesional yang dapat digunakan secara mandiri tanpa AI.

Arsitektur AI memisahkan tiga lingkungan:

1. Built-in AI — layanan AI bawaan produk yang konfigurasi, aktivasi, dan operasionalnya dikendalikan pemilik melalui Admin Dashboard.
2. BYOK (Bring Your Own Key) — sistem yang memungkinkan setiap pengguna menghubungkan dan mengelola API key serta provider AI miliknya sendiri.
3. Development AI — layanan AI yang digunakan untuk membangun, menguji, dan memelihara produk.

Ketiga lingkungan tersebut harus memiliki pemisahan konfigurasi, kredensial, penggunaan, hak akses, dan pengelolaan biaya.

Strategi produk menggunakan prinsip:

Free First, BYOK Enabled, Community Supported.

Seluruh fitur produk ditujukan tersedia secara gratis bagi semua pengguna. Strategi aktif tidak mencakup Freemium/Premium, langganan berbayar, iklan, AI Credits, maupun penguncian fitur berdasarkan paket.

Keberlanjutan operasional dapat didukung melalui donasi komunitas yang sepenuhnya sukarela dan transparan.

Strategi pengembangan dibagi menjadi dua tahap:

* Build & Private Use: pembangunan dan pengujian/penggunaan pribadi. Target Rp0 berlaku untuk Development AI dan infrastruktur pengembangan; Product AI serta biaya operasional produk diatur secara terpisah.
* Public Launch: peluncuran publik dengan tetap mengutamakan akses gratis, efisiensi infrastruktur, BYOK, dan dukungan donasi komunitas apabila diperlukan.

Produk dirancang sebagai aplikasi web responsif yang mendukung desktop, tablet, smartphone, dan Progressive Web App (PWA).

Produk memiliki tiga lingkungan pengelolaan yang terpisah:

1. User Workspace.
2. User Settings.
3. Admin Dashboard / Owner Control Center.

Admin Dashboard menjadi pusat kendali pemilik untuk mengelola layanan, aktivasi fitur, Built-in AI, akses BYOK secara global, infrastruktur, keamanan, pengguna, integrasi, dan operasional produk.

⸻

2. VISI PRODUK

2.1 Visi

Membangun satu workspace profesional yang menyatukan penulisan, pengolahan dokumen, pemrograman, pengembangan proyek, dan kecerdasan buatan dalam lingkungan kerja yang terintegrasi, aman, fleksibel, gratis, dan mudah digunakan.

2.2 Posisi Produk

A Unified Workspace for Writing, Coding, and AI-Powered Work.

Satu workspace terpadu untuk menulis, melakukan pemrograman, mengelola proyek, dan menyelesaikan berbagai pekerjaan dengan dukungan AI.

2.3 Filosofi Produk

AI-First Workspace, Professional Editor.

AI menjadi lapisan kecerdasan utama yang membantu pekerjaan pengguna, sedangkan Notepad dan Code Editor tetap menjadi alat profesional yang mandiri.

Prinsip utama:

* AI membantu, bukan mengambil alih kendali pengguna.
* Pengguna memiliki kendali atas dokumen, kode, dan data miliknya.
* Fitur inti tetap berfungsi tanpa AI.
* Built-in AI, BYOK, dan Development AI merupakan lingkungan yang terpisah.
* Pengalaman harus sederhana bagi pemula sekaligus mendalam bagi profesional.
* Kualitas tidak boleh dikorbankan demi banyaknya fitur.
* Fitur utama tidak boleh sengaja dibatasi untuk mendorong pembayaran.
* Pengguna tetap dapat mengakses dan mengekspor data miliknya.

2.4 Target Pengguna

Produk ditujukan untuk:

* Pengguna umum.
* Pelajar dan mahasiswa.
* Penulis dan pekerja administratif.
* Pengguna yang membutuhkan aplikasi pencatatan profesional.
* Programmer pemula.
* Developer profesional.
* Pengembang aplikasi dan proyek.
* Pengguna AI untuk produktivitas dan pekerjaan teknis.

2.5 Identitas Produk

Nama produk belum ditetapkan.

Nama, identitas visual, logo, domain, dan elemen branding akan ditentukan pada tahap berikutnya tanpa mengubah visi dan prinsip dasar produk.

⸻

3. KOMPONEN UTAMA PRODUK

3.1 Professional Notepad

Notepad profesional dengan tiga mode:

* Rich Text.
* Markdown.
* Plain Text.

Ketiganya ditargetkan tersedia dalam MVP.

Tujuannya menyediakan satu alat yang mampu menangani kebutuhan pencatatan sederhana hingga penyusunan dokumen profesional.

Notepad harus dapat digunakan secara mandiri tanpa AI.

3.2 Professional Code Editor

Code Editor dengan kemampuan IDE profesional, meliputi:

* Syntax Highlighting.
* Code Completion dan IntelliSense.
* Code Navigation.
* Refactoring.
* Debugging.
* Integrated Terminal.
* Git Integration.
* Project Explorer.
* Extensions dan Plugins.
* AI-Assisted Coding.
* Multi-file Editing.
* Project Management.

Kemampuan aktual dapat berbeda menurut bahasa pemrograman, parser, language server, runtime, extension, dan ketersediaan tooling.

Code Editor harus tetap dapat digunakan tanpa AI.

3.3 AI Workspace

Satu lingkungan AI terpadu yang terdiri dari tiga tingkatan kemampuan.

AI Assistant

Membantu pengguna melalui:

* Menjawab pertanyaan.
* Menjelaskan dokumen dan kode.
* Memberikan saran.
* Membantu analisis dan pemecahan masalah.
* Menjelaskan error.
* Membantu memahami proyek.
* Memberikan panduan penggunaan fitur.

AI Editor

Membantu pengguna melakukan perubahan terhadap konten:

* Membuat dokumen dan kode.
* Mengedit konten.
* Memperbaiki tulisan dan kode.
* Melakukan refactoring.
* Mengoptimalkan kode.
* Membuat perubahan berdasarkan instruksi.
* Mengedit beberapa bagian atau file sesuai konteks dan izin.

Perubahan harus dapat ditinjau sebelum diterapkan.

AI Agent

Membantu menjalankan pekerjaan bertahap:

* Merencanakan pekerjaan.
* Memecah tugas menjadi beberapa langkah.
* Mengelola file dan folder.
* Membuat struktur proyek.
* Membaca dan mengedit beberapa file.
* Menjalankan perintah.
* Menjalankan pengujian.
* Menganalisis hasil.
* Memperbaiki masalah sesuai izin.
* Melaporkan hasil pekerjaan.

AI Agent harus bekerja dalam lingkungan eksekusi terisolasi dengan pembatasan:

* Akses filesystem.
* Akses jaringan.
* Penggunaan CPU dan memori.
* Waktu eksekusi.
* Hak akses.
* Proses yang boleh dijalankan.

Tindakan berisiko harus memerlukan persetujuan pengguna.

3.4 Pengelolaan Proyek dan File

Menyediakan pengelolaan terpadu untuk:

* Dokumen.
* File.
* Folder.
* Workspace.
* Proyek.
* Struktur direktori.
* Riwayat pekerjaan.
* Favorit.
* File terbaru.

Pengguna dapat mengelola pekerjaan Notepad dan Code Editor tanpa harus berpindah ke aplikasi terpisah.

3.5 Development Tools

Menyediakan:

* Terminal.
* Debugger.
* Git.
* Project Explorer.
* Extension System.
* Search Across Files.
* Problems Panel.
* Command Palette.
* Execution Environment.

Seluruh komponen dikembangkan sebagai bagian dari satu workspace.

3.6 User Workspace

User Workspace merupakan lingkungan utama tempat pengguna bekerja.

Mencakup:

* Home.
* Notepad.
* Code Editor.
* Projects.
* Files / Explorer.
* Favorites.
* Recent.
* AI Workspace.
* Notification Center.
* Workspace Overview.

3.7 User Settings

User Settings merupakan lingkungan pengaturan pribadi pengguna.

Mencakup:

* Profil dan akun.
* Preferensi tampilan.
* Bahasa.
* Pengaturan editor.
* Pengaturan Notepad.
* Pengaturan AI.
* BYOK.
* Provider dan model AI.
* Integrasi cloud storage.
* Sinkronisasi.
* Privasi dan keamanan.
* Keyboard Shortcuts.
* Import dan Export Configuration.

3.8 Admin Dashboard / Owner Control Center

Admin Dashboard merupakan lingkungan khusus untuk pemilik dan administrator yang memiliki wewenang.

Fungsinya mengelola operasional produk secara global, termasuk:

* Built-in AI.
* Akses BYOK.
* Feature Management.
* Provider Management.
* Storage Management.
* Infrastructure Management.
* User Management.
* Security Management.
* Integration Management.
* Donation Management.
* System Maintenance.
* Monitoring dan Audit.

Admin Dashboard harus terpisah dari User Workspace dan User Settings.

⸻

4. PENGALAMAN PRODUK

4.1 Platform

MVP berbasis web dan mendukung:

* Desktop.
* Tablet.
* Smartphone.
* Progressive Web App (PWA).

Aplikasi native desktop bukan prioritas MVP.

4.2 Pengalaman Responsif

Produk menggunakan pendekatan Progressive Compatibility.

Desktop, tablet, dan smartphone harus mendapatkan pengalaman yang dirancang sesuai karakteristik perangkat masing-masing.

Smartphone tidak boleh hanya menjadi versi desktop yang diperkecil.

4.3 Arah Visual

Arah visual:

Premium Modern — Professional Neutral.

Karakteristik:

* Elegan.
* Minimalis.
* Profesional.
* Bersih dan terstruktur.
* Tidak terlalu banyak kartu.
* Penggunaan warna dan animasi terkendali.
* Fokus pada kenyamanan dan produktivitas.
* Tidak mengganggu ruang kerja dengan elemen dekoratif berlebihan.

Referensi inspirasi:

* Linear: detail visual dan konsistensi antarmuka.
* Raycast: interaksi dan pengalaman penggunaan perintah.
* Zed: pengalaman editor.

Referensi tersebut merupakan inspirasi, bukan untuk disalin.

4.4 Tema

* Dark Theme sebagai tema bawaan.
* Light Theme sebagai alternatif.
* System Theme sebagai pilihan tambahan.
* Preferensi tema tersimpan.
* Perubahan tema tidak boleh menyebabkan tampilan berkedip atau kehilangan preferensi.

4.5 Bahasa

Bahasa Indonesia dan Inggris tersedia sejak MVP.

Struktur aplikasi harus mendukung penambahan bahasa lain tanpa membangun ulang sistem antarmuka.

Bahasa antarmuka tidak mengubah bahasa dokumen, kode, maupun instruksi AI.

4.6 Home dan Navigasi

Home menggunakan pendekatan hybrid yang menggabungkan:

* AI Prompt.
* Quick Actions.
* Recent Documents.
* Recent Projects.
* Favorites.
* Workspace Overview.
* Sync Status.
* AI Activity Center.

Navigasi utama:

* Home.
* Notepad.
* Code Editor.
* Projects.
* Files / Explorer.
* Favorites.
* Recent.
* AI Workspace.
* Settings.

4.7 Interaksi AI Global

AI dapat diakses melalui:

* Persistent AI Sidebar.
* AI Command Palette.
* Contextual AI Menu.

Konteks AI mengikuti workspace, proyek, dokumen, atau file yang sedang dikerjakan sesuai izin pengguna.

AI dapat memberikan saran secara proaktif, tetapi tidak boleh mengubah konten secara diam-diam.

Pengguna harus dapat mengatur konteks dan ruang lingkup data yang dikirim kepada AI.

4.8 AI Activity Center

Menyediakan informasi aktivitas AI:

* Permintaan yang sedang diproses.
* Riwayat tugas.
* Status AI Agent.
* Status eksekusi.
* Penggunaan provider.
* Error.
* Kebutuhan persetujuan.
* Hasil pekerjaan.

Informasi penggunaan dan biaya ditampilkan sejauh didukung oleh provider.

4.9 Kompatibilitas Perangkat

Pengalaman penggunaan harus mempertimbangkan:

* Ukuran layar.
* Jenis perangkat.
* Input sentuh.
* Keyboard fisik.
* Virtual keyboard.
* Keterbatasan resource.
* Koneksi internet.
* Kemampuan runtime.

Fitur yang membutuhkan kemampuan khusus boleh memiliki ketersediaan berbeda menurut perangkat, tetapi keterbatasannya harus dijelaskan secara transparan.

⸻

5. STRATEGI KECERDASAN BUATAN

5.1 Pemisahan Arsitektur Sistem AI

Produk memiliki tiga lingkungan AI yang harus dipisahkan secara menyeluruh.

Built-in AI

* Disediakan dan dikelola pemilik produk.
* Aktivasi dikendalikan melalui Admin Dashboard.
* Pemilik menentukan provider dan model.
* Pemilik mengatur anggaran dan batas penggunaan.
* Pemilik dapat mengaktifkan atau menonaktifkan layanan.
* Dapat menggunakan kuota operasional untuk menjaga biaya.

BYOK (Bring Your Own Key)

* Disediakan melalui integrasi API key milik pengguna.
* Pengguna memilih provider.
* Pengguna memilih model.
* Pengguna mengatur prioritas dan routing.
* Pengguna mengatur fallback sesuai konfigurasi.
* Pengguna bertanggung jawab terhadap biaya provider masing-masing.

Development AI

Digunakan untuk membangun, menguji, mengembangkan, dan memelihara produk melalui AI coding agent maupun layanan AI pengembangan lainnya.

Ketiga lingkungan tersebut tidak boleh dicampur.

Pemisahan harus berlaku pada:

* Konfigurasi.
* Credential Management.
* Provider Management.
* Model Routing.
* Request Processing.
* Usage Tracking.
* Budget Control.
* Permission.
* Error Handling.
* Logging.
* Data Access.
* Pengelolaan biaya.

Tidak boleh ada perpindahan otomatis antarlingkungan AI tanpa aturan dan persetujuan yang sesuai.

5.2 Pengelolaan Built-in AI

Built-in AI merupakan layanan opsional yang dikendalikan pemilik.

Kontrol mencakup:

* Master ON/OFF.
* AI Assistant ON/OFF.
* AI Editor ON/OFF.
* AI Agent ON/OFF.
* Provider Selection.
* Model Selection.
* Model Routing.
* Usage Quota.
* Budget Limit.
* Rate Limit.
* Usage Monitoring.
* Emergency Kill Switch.

Jika Master Built-in AI OFF:

* Tidak ada permintaan baru ke API Built-in AI.
* Tidak ada biaya API Built-in AI akibat permintaan baru.
* Fungsi BYOK tetap berjalan.
* Fitur Notepad dan Code Editor tetap dapat digunakan.
* Pengguna mendapat informasi bahwa Built-in AI sedang tidak tersedia.

Emergency Kill Switch harus dapat menghentikan layanan Built-in AI ketika terjadi masalah biaya, keamanan, penyalahgunaan, atau gangguan provider.

5.3 Pengelolaan BYOK

BYOK tersedia bagi semua pengguna tanpa pembatasan paket atau kewajiban berlangganan.

Pengguna dapat:

* Menghubungkan beberapa provider.
* Menambahkan API key.
* Menghapus API key.
* Menguji koneksi.
* Memilih model.
* Menentukan model default.
* Mengatur prioritas provider.
* Mengatur model berdasarkan jenis tugas.
* Mengatur mode manual atau otomatis.
* Mengatur fallback.
* Melihat penggunaan dan estimasi biaya jika tersedia.

Pengguna bertanggung jawab terhadap biaya penggunaan API berdasarkan ketentuan provider masing-masing.

Kontrol BYOK Global

Admin Dashboard memiliki saklar global BYOK.

Jika BYOK ON:

* Pengguna dapat menghubungkan provider.
* Pengguna dapat mengelola API key.
* Pengguna dapat menggunakan model sesuai konfigurasi dan dukungan produk.

Jika BYOK OFF:

* Pengguna tidak dapat mengaktifkan atau menggunakan layanan BYOK.
* Sistem tidak mengirim permintaan baru menggunakan API key BYOK.
* Pengguna diberi informasi mengenai status layanan.
* API key pribadi tidak boleh dihapus atau diambil alih oleh pemilik hanya karena layanan dinonaktifkan.

Kontrol global ini tidak boleh memberikan akses kepada pemilik untuk melihat, membaca, atau mengambil API key pribadi pengguna.

BYOK OFF tidak boleh otomatis mengaktifkan Built-in AI.

5.4 Arsitektur Multi-Provider

Arsitektur harus mendukung beberapa provider dan model melalui lapisan adapter.

Provider wajib MVP:

* OpenAI.
* Gemini.
* Claude.
* OpenRouter.
* Provider yang kompatibel dengan API standar.
* Provider lain yang memenuhi persyaratan.

Pemilihan aktual harus mempertimbangkan:

* Kemampuan teknis.
* API Compatibility.
* Tool Calling.
* Context Window.
* Kecepatan.
* Stabilitas.
* Privasi.
* Syarat penggunaan.
* Rate Limit.
* Kuota.
* Biaya.

Tidak boleh mengasumsikan semua provider menyediakan layanan gratis atau memiliki ketentuan penggunaan yang sama.

5.5 Pemisahan Development AI dan Product AI

Development AI

Digunakan oleh AI coding agent untuk membangun dan memelihara produk.

Product AI

Digunakan oleh pengguna akhir melalui Built-in AI atau BYOK.

Keduanya harus terpisah dalam:

* Credential.
* Configuration.
* API Routing.
* Usage Tracking.
* Billing Responsibility.
* Documentation.
* Permission.

5.6 Alur Pengembangan Multi-AI yang Efisien

Pengembangan menggunakan beberapa model dan AI coding agent dengan pendekatan efisiensi konteks.

Tujuannya:

* Mengurangi konsumsi token yang tidak perlu.
* Menghindari percakapan terlalu panjang.
* Memungkinkan pergantian model.
* Mempertahankan pemahaman proyek.
* Memungkinkan pekerjaan dilanjutkan setelah batas kuota tercapai.
* Menghindari pengulangan pekerjaan yang sudah terverifikasi.

Dokumentasi dan checkpoint harus membantu AI coding agent melanjutkan pekerjaan tanpa perlu membaca seluruh dokumentasi atau mengulang seluruh proses dari awal.

5.7 Pemilihan Model Berdasarkan Kemampuan

Model dipilih berdasarkan kecocokan kemampuan terhadap tugas.

Contoh:

* Arsitektur: penalaran kompleks.
* Coding: kemampuan pemrograman dan penggunaan tools.
* UI/UX: pemahaman desain dan visual.
* Debugging: analisis kesalahan.
* Testing: ketelitian dan evaluasi.
* Dokumentasi: pemahaman konteks dan penulisan.

Routing harus mempertimbangkan kemampuan model, kompatibilitas, ketersediaan, prioritas, dan batas provider.

5.8 Pergantian API dan Failover Otomatis

Sistem routing harus mendukung pergantian provider sejauh memungkinkan.

Ketika API utama mencapai batas penggunaan:

1. Sistem membaca respons provider.
2. Sistem memeriksa jenis batas penggunaan dan waktu tunggu.
3. Sistem melakukan cooldown dan retry jika sesuai.
4. Sistem memeriksa provider alternatif yang telah dikonfigurasi.
5. Sistem memastikan alternatif kompatibel dengan tugas.
6. Sistem melanjutkan pekerjaan dari checkpoint jika memungkinkan.
7. Jika seluruh provider tidak tersedia, pekerjaan ditunda dan status dijelaskan.

Aturan:

* Tidak boleh berpindah ke provider berbayar tanpa persetujuan pengguna.
* Tidak boleh mengabaikan batas penggunaan resmi provider.
* Tidak boleh mengulang pekerjaan yang sudah berhasil tanpa kebutuhan.
* Pekerjaan dan perubahan yang belum disimpan harus dipertahankan.
* Sistem harus menjelaskan kegagalan jika fallback tidak memungkinkan.

Tidak ada jaminan bahwa seluruh provider mendukung failover otomatis.

5.9 Pengujian dan Kualifikasi Model

Model baru harus diuji sebelum dimasukkan ke daftar model yang dapat digunakan secara otomatis.

Pengujian mencakup:

* Reasoning.
* Coding.
* Tool Calling.
* Context Handling.
* Speed.
* Stability.
* Request Limit.
* Token Limit.
* Task Suitability.
* Privacy.
* Terms of Use.

Model yang belum memenuhi kriteria tidak boleh digunakan secara otomatis untuk tugas penting.

5.10 Prioritas API Gratis untuk Pengembangan

Pengembangan mengikuti pendekatan Free-First untuk meminimalkan biaya dan mempertahankan target biaya pengembangan Rp0.

Prioritas ini berlaku khusus untuk Development AI, yaitu layanan AI, API, dan model yang digunakan untuk membangun, menguji, memelihara, serta meningkatkan produk.

Development AI harus memprioritaskan layanan gratis yang sesuai dengan kebutuhan, dengan tetap mempertimbangkan:

* Kualitas.
* Kompatibilitas.
* Kuota.
* Rate Limit.
* Ketentuan penggunaan.
* Privasi.
* Keandalan.

Penggunaan layanan Development AI berbayar dan sumber daya pengembangan berbayar lainnya harus mendapatkan persetujuan eksplisit pemilik.

Tidak boleh ada fallback berbayar, langganan, peningkatan paket, atau penagihan otomatis.

Kebijakan Free-First ini tidak berlaku sebagai pembatasan global bagi Product AI.

Product AI terdiri dari Built-in AI dan BYOK. Pemilihan provider dan model mengikuti kebutuhan produk, preferensi pengguna, ketersediaan provider, transparansi biaya, persetujuan pengguna, dan pengaturan yang dikendalikan pemilik.

Pengguna bebas memilih provider dan model Product AI gratis maupun berbayar sesuai preferensi dan persetujuan mereka.

Development AI dan Product AI harus tetap terpisah dalam kredensial, konfigurasi, penggunaan, hak akses, dan pengelolaan biaya.

5.11 Privasi Data AI

* Dokumen tidak dikirim seluruhnya secara otomatis.
* Pengguna mengontrol ruang lingkup data yang dibagikan.
* Akses AI mengikuti izin workspace, proyek, dan file.
* API key tidak boleh disimpan sebagai teks biasa.
* API key tidak boleh dibagikan kepada pengguna lain.
* Kredensial tidak boleh disinkronkan secara tidak aman.
* Penggunaan AI eksternal harus transparan.
* Pengguna dapat mencabut koneksi provider.
* Data sensitif harus ditangani dengan perlindungan yang memadai.

⸻

6. STRATEGI NOTEPAD

Ketiga mode Notepad merupakan bagian dari MVP.

6.1 Rich Text — MVP

Pemformatan

* Bold.
* Italic.
* Underline.
* Strikethrough.
* Text Color.
* Highlight.
* Heading H1–H6.
* Paragraph.
* Bullet List.
* Numbered List.
* Checklist.
* Blockquote.
* Horizontal Divider.
* Alignment.
* Indentation.
* Paragraph Spacing.
* Undo dan Redo.

Peralatan Dokumen

* Tabel dengan pengelolaan baris dan kolom.
* Hyperlink.
* Find & Replace.
* Pengaturan font.
* Pengaturan ukuran font.
* Word Count.
* Character Count.
* Reading Time.
* Focus Mode.

Keandalan

* Autosave.
* Crash Recovery.
* Version History.

Ekspor

* PDF.
* HTML.
* TXT.
* Browser Print.
* Print Preview.

Penyisipan gambar dalam Rich Text masuk Roadmap.

6.2 Markdown — MVP

Mode Pengeditan

* Editor Mode.
* Live Preview.
* Split View.

Dukungan Markdown

CommonMark dan ekstensi GFM menjadi standar dasar.

Mendukung:

* Heading.
* Bold.
* Italic.
* Strikethrough.
* Blockquote.
* Horizontal Rule.
* Inline Code.
* Code Block.
* Lists.
* Task Lists.
* Tables.
* Autolink URL.
* Syntax Highlighting.

Produktivitas

* Toolbar.
* Keyboard Shortcuts.
* Find & Replace.
* Word Count.
* Character Count.
* Undo.
* Redo.

Ekspor

* Markdown.
* HTML.
* PDF.
* Print Preview.
* Print.

Penyisipan gambar masuk Roadmap.

6.3 Plain Text — MVP

Mendukung:

* Teks murni tanpa pemformatan Rich Text.
* Find & Replace.
* Word Count.
* Character Count.
* Undo.
* Redo.
* Autosave.
* Crash Recovery.
* Version History.
* Focus Mode.
* Font Family.
* Font Size.
* Word Wrap.
* Line Numbers.
* Indentation.
* Tab Size.
* Pengaturan tampilan teks.

6.4 Pengembangan Notepad Selanjutnya

Roadmap:

* Konversi Rich Text ke Markdown.
* Konversi Markdown ke Rich Text.
* Konversi antar-mode dengan perlindungan terhadap kehilangan format.
* Penyisipan gambar.
* Advanced PDF Editing.
* DOCX Editing.
* XLSX Editing.
* Spreadsheet Viewer.
* Data Viewer.
* Advanced Document Import dan Export.

⸻

7. STRATEGI CODE EDITOR

7.1 Dukungan Bahasa Pemrograman — Target MVP

Bahasa yang ditargetkan:

HTML, CSS, JavaScript, TypeScript, Python, PHP, Java, Go, C#, Rust, C, C++, Assembly, JSON, XML, YAML, SQL, Bash, Shell, PowerShell, Markdown, TOML, Dockerfile, Ruby, Swift, dan Kotlin.

Dukungan aktual bergantung pada parser, language server, runtime, formatter, debugger, dan tooling.

7.2 Kemampuan Pengeditan

* Syntax Highlighting.
* Auto Language Detection.
* Manual Language Selection.
* Bracket Matching.
* Auto Closing Brackets.
* Auto Closing Quotes.
* Code Folding.
* Auto Indentation.
* Comment / Uncomment.
* Multiple Cursors.
* Find & Replace.
* Regex Search.
* Code Formatting.
* Quick Fix.
* Refactoring.

7.3 IntelliSense

Target kemampuan:

* Code Completion.
* Variable Suggestions.
* Function Suggestions.
* Parameter Hints.
* Import Suggestions.
* Hover Documentation.
* Type Information.
* Contextual Completion.

Kemampuan aktual bergantung pada language server dan tooling.

7.4 Navigasi Kode

* Go to Definition.
* Go to Declaration.
* Find All References.
* Rename Symbol.
* Go to Line.
* Symbol Search.
* Peek Definition.

7.5 Debugger

Target kemampuan:

* Breakpoints.
* Step Over.
* Step Into.
* Step Out.
* Continue.
* Pause.
* Variable Inspection.
* Call Stack.
* Watch Expressions.
* Debug Console.
* Conditional Breakpoints.
* Exception Breakpoints.

Eksekusi dan debugging kode harus menggunakan Secure Execution API atau lingkungan eksekusi terisolasi.

Kode pengguna tidak boleh dijalankan secara langsung pada aplikasi utama atau server utama tanpa isolasi.

Selama pembangunan dan penggunaan pribadi:

* Mengutamakan eksekusi lokal.
* Menggunakan pendekatan browser-based jika layak dan aman.
* Tidak menggunakan layanan eksekusi hosted berbayar tanpa persetujuan.
* Menunda kemampuan yang tidak dapat disediakan secara aman dengan sumber daya yang tersedia.

Pada peluncuran publik, infrastruktur eksekusi dapat disediakan melalui layanan terkelola atau infrastruktur sendiri berdasarkan perhitungan biaya dan keamanan.

7.6 Integrated Terminal

Target kemampuan:

* Interactive Shell.
* Bash dan shell sesuai runtime.
* Menjalankan perintah.
* Navigasi direktori.
* Pengelolaan direktori.
* Instalasi dependency.
* Menjalankan program.
* Menghentikan program.
* Multiple Sessions.
* Real-time Output.
* Integrasi AI Agent.
* Integrasi Debugger.

PowerShell memerlukan runtime Windows yang sesuai.

Selama pembangunan dan penggunaan pribadi, terminal harus mengutamakan solusi lokal atau browser-based yang layak.

Terminal hosted tidak boleh menimbulkan tagihan tanpa persetujuan.

7.7 Integrasi Git

Target kemampuan:

* Init.
* Clone.
* Stage.
* Unstage.
* Commit.
* Push.
* Pull.
* Branch Management.
* Merge.
* Rebase.
* Diff Viewer.
* File History.
* Conflict Resolution.
* GitHub Integration.
* GitLab Integration.
* SSH Authentication.
* HTTPS Authentication.
* .gitignore Editor.

Tindakan berisiko harus memerlukan konfirmasi pengguna.

7.8 Project Explorer

Mendukung:

* File and Folder Hierarchy.
* Create.
* Open.
* Rename.
* Move.
* Delete.
* Drag and Drop.
* Multi-tab.
* Favorites.
* Recent.
* File Search.
* Context Menu.
* Multiple Projects.
* Git Status.
* Restore Tabs.
* Unsaved Changes Protection.

7.9 Extensions dan Plugins

Target kemampuan:

* Language Extensions.
* Themes.
* Icon Themes.
* Formatters.
* Linters.
* Debuggers.
* Snippets.
* Framework Integrations.
* Marketplace.
* Install.
* Update.
* Uninstall.
* Configure.

Extension System harus memperhatikan:

* Compatibility.
* Security.
* Permission.
* Isolation.
* Resource Usage.
* Extension Review.
* Update Management.

Extension tidak boleh mendapatkan akses berlebihan tanpa izin yang sesuai.

7.10 Produktivitas dan Tata Letak

* Split Editor.
* Multipanel.
* Minimap.
* Breadcrumbs.
* Outline.
* Problems Panel.
* Search Across Files.
* Custom Shortcuts.
* Command Palette.
* Zen / Focus Mode.
* Persistent Layout Preferences.

7.11 Code Editor Mobile

Pengalaman mobile dirancang secara khusus.

Target kemampuan:

* Editor.
* Syntax Highlighting.
* Autocomplete sesuai dukungan runtime.
* Find & Replace.
* Multiple Cursors.
* Project Explorer.
* AI Assistant.
* Terminal sesuai kemampuan runtime.
* Debugger sesuai kemampuan runtime.
* Git.
* Keyboard Accessory Toolbar.
* Portrait dan Landscape.
* Penyimpanan posisi cursor.
* Pemulihan tab.

Panel dan fitur kompleks dapat menggunakan layar khusus atau bottom sheet agar nyaman pada perangkat kecil.

7.12 Kolaborasi

Basic Collaboration merupakan bagian wajib MVP: berbagi dokumen/workspace, undangan, role Owner/Editor/Viewer, permission enforcement, sinkronisasi konten bersama, pengelolaan anggota, dan revocation. Berlaku untuk dokumen dan kode sesuai dukungan resource.

Arsitektur dan UX mendukung:
* Invite dan penerimaan undangan yang terikat pada identitas penerima.
* Viewer read-only dan Editor dengan izin tulis sesuai resource.
* Daftar anggota, perubahan role, remove/leave, dan revoke access.
* E2EE per resource dengan encrypted key envelope bagi setiap collaborator berwenang.
* Key rotation untuk konten berikutnya setelah revocation.
* Status sinkronisasi konten bersama dan penanganan konflik yang aman.

Advanced simultaneous editing, shared cursors/selections, presence, dan collaborative editing real-time tingkat lanjut merupakan roadmap. Penundaan fitur advanced tidak boleh menunda Basic Collaboration MVP.

⸻

8. STRATEGI PENYIMPANAN DAN DATA

8.1 Filosofi Utama

Produk menggunakan pendekatan:

Local-First + Cloud-Ready + User-Owned Data.

Penyimpanan dibagi menjadi tiga kategori.

A. Local Storage

Penyimpanan pada perangkat pengguna.

Fungsi:

* Menyimpan dokumen dan proyek.
* Mendukung offline editing.
* Menyimpan cache.
* Menjaga pekerjaan ketika koneksi terputus.
* Mempertahankan perubahan yang belum disinkronkan.

B. Built-in Cloud Storage

Penyimpanan cloud bawaan produk.

Fungsi:

* Cloud Sync.
* Backup.
* Akses lintas perangkat.
* Version History.
* Recovery.
* Workspace Synchronization.

C. External Cloud Storage

Penyimpanan cloud milik pengguna sendiri.

Provider wajib MVP:

* Google Drive.
* OneDrive.
* Dropbox.
* Nextcloud.


External Cloud Storage tersedia bagi semua pengguna tanpa pembatasan paket atau langganan.

Pengguna dapat menghubungkan beberapa provider dan memilih lokasi penyimpanan untuk dokumen atau proyek jika integrasi mendukung.

8.2 Kemampuan External Cloud Storage

Target kemampuan:

* Connect Provider.
* Disconnect Provider.
* Multiple Provider Connections.
* Browse Files.
* Open Files.
* Edit Files.
* Save Back to Provider.
* Move Between Providers (hanya jika didukung API provider).
* Local Cache.
* Offline Access sesuai kemampuan cache, izin, dan batas API provider; status harus akurat.
* Sync Status.
* Conflict Detection.
* Conflict Resolution.
* Provider Permission Management.

Integrasi harus menghormati OAuth, minimum permissions, API limits, app verification, dan ketentuan masing-masing provider.

Produk tidak boleh mengklaim bahwa penyimpanan eksternal tidak terbatas atau selalu gratis.

External Cloud Storage mengurangi ketergantungan pada kapasitas penyimpanan internal produk, tetapi tidak menggantikan kebutuhan hosting, database, autentikasi, atau layanan backend.

8.3 Pengeditan Offline

Prinsip:

* Pengguna dapat bekerja tanpa koneksi.
* Perubahan disimpan secara lokal.
* Sinkronisasi dilakukan ketika koneksi tersedia.
* Pekerjaan yang belum tersinkronisasi harus dipertahankan.
* Conflict Detection harus tersedia.
* Tidak boleh ada silent overwrite.
* Status sinkronisasi harus transparan.

8.4 Pengelolaan Konflik

Sistem harus menangani:

* Perubahan bersamaan.
* Perbedaan versi.
* Konflik antarperangkat.
* Konflik antara local dan cloud.
* Konflik antara penyimpanan internal dan external provider.

Pengguna harus mendapat informasi dan pilihan penyelesaian konflik.

Sistem tidak boleh diam-diam menimpa versi yang lebih baru.

8.5 Pengelolaan Kuota Built-in Cloud

Jika kapasitas cloud internal mencapai batas:

* Data lokal tetap dipertahankan.
* Pengguna diberi informasi.
* Data tidak boleh dihapus otomatis.
* Tidak ada penagihan otomatis.
* Tidak ada upgrade otomatis.
* External Cloud Storage dapat ditawarkan sebagai alternatif.
* Sinkronisasi yang terdampak dapat ditunda secara aman.

8.6 Portabilitas Data

Pengguna harus dapat:

* Mengunduh data.
* Mengekspor dokumen.
* Mengekspor proyek.
* Mencadangkan data.
* Memulihkan data.
* Memindahkan data.
* Menghapus data.

Tidak boleh ada data lock-in.

8.7 Pembangunan dan Penggunaan Pribadi

Selama pembangunan dan penggunaan pribadi:

* Mengutamakan penyimpanan lokal.
* Menggunakan layanan cloud gratis jika tersedia dan sesuai ketentuan.
* Tidak mewajibkan layanan berbayar.
* Tidak mengaktifkan billing otomatis.
* Jika kuota gratis habis, data lokal tetap tersedia dan sinkronisasi dapat ditunda.

8.8 Strategi Hosting dan Infrastruktur

Cloudflare merupakan kandidat infrastruktur yang dapat dievaluasi karena ketersediaan layanan free tier.

Komponen yang dapat dipertimbangkan antara lain Pages, Workers, D1, R2, atau layanan lain yang sesuai.

Namun, belum ada keputusan teknologi final.

Setiap layanan harus diperiksa berdasarkan:

* Kuota.
* Batas penggunaan.
* Kebijakan free tier.
* Ketentuan penggunaan.
* Keamanan.
* Biaya.
* Portabilitas.
* Kelayakan penggunaan publik.

Arsitektur harus portabel agar dapat berpindah provider tanpa membangun ulang seluruh produk.

Prinsip portabilitas:

* Provider abstraction.
* Modular backend.
* Database portability.
* Storage portability.
* Environment-based configuration.
* Standard interfaces.
* Deployment documentation.

Tidak ada infrastruktur berbayar atau domain berbayar yang boleh diaktifkan tanpa persetujuan eksplisit pemilik.

⸻

9. KEAMANAN DAN PRIVASI

Keamanan dan privasi merupakan persyaratan inti produk.

Mencakup:

* Encryption in Transit.
* Encryption at Rest.
* User Data Isolation.
* Role and Permission Management.
* AI Access Control.
* API Key Protection.
* Secure Execution Sandbox.
* Audit Events.
* Data Deletion.
* Unauthorized Access Protection.
* Backup.
* Recovery.
* Session Security.
* Access Monitoring.
* Extension Security.
* Integration Security.

Persetujuan pengguna tidak menggantikan kebutuhan isolasi teknis.

Keamanan harus diperhitungkan sejak tahap pembangunan.

9.1 Perlindungan Kredensial

* API key harus dilindungi.
* API key tidak boleh ditampilkan kepada pihak yang tidak berwenang.
* API key tidak boleh disimpan sebagai teks biasa.
* API key tidak boleh masuk ke log atau error report.
* API key tidak boleh masuk ke repository.
* Penghapusan atau pencabutan koneksi harus ditangani dengan aman.

9.2 Keamanan Eksekusi

Kode pengguna, terminal, extension, dan AI Agent harus berjalan dalam batas isolasi yang sesuai.

Pengamanan mencakup:

* Filesystem isolation.
* Network restrictions.
* Resource limits.
* Execution timeout.
* Permission boundaries.
* Process isolation.
* Secret protection.

9.3 Keamanan Admin

Admin Dashboard harus menggunakan:

* Role-Based Access Control.
* Permission Separation.
* Secure Authentication.
* Audit Logs.
* Confirmation untuk tindakan berisiko.
* Session Management.
* Security Alerts.

Pemilik tidak otomatis memiliki hak untuk membaca data pribadi atau API key pengguna.

⸻

10. AKUN DAN ONBOARDING

10.1 Autentikasi — Target MVP

* Email Registration.
* Login.
* Email Verification.
* Google Login.
* Forgot Password.
* Reset Password.
* Profile Management.
* Session Management.
* Device Management.
* Logout.
* Security Settings.
* Account Deletion.
* Data Deletion.

10.2 Guest Mode

Pengguna dapat menggunakan aplikasi dalam mode lokal tanpa membuat akun.

Cloud Sync dan fitur yang membutuhkan akun memerlukan autentikasi.

Data Guest harus dapat dipindahkan ke akun tanpa kehilangan data.

10.3 Onboarding

Proses onboarding mencakup:

* Welcome.
* Pilihan Notepad, Code Editor, atau keduanya.
* Pengenalan fitur.
* Pengenalan AI.
* Informasi perbedaan Built-in AI dan BYOK.
* Koneksi Provider jika diperlukan.
* Pembuatan Workspace.
* Sample Documents.
* Sample Projects.
* Interactive Tutorial.

Onboarding dapat dilewati dan dibuka kembali.

⸻

11. FITUR GLOBAL PRODUK

11.1 Global Search

Pencarian lintas:

* File dan Folder.
* Isi Notepad.
* Kode dalam proyek.
* Nama Workspace.
* Nama Project.
* AI Task History.
* Settings.

Hasil pencarian harus mengikuti permission pengguna.

11.2 Notification Center

Mencakup:

* Sync Status.
* Conflict Alerts.
* AI Agent Status.
* Approval Requests.
* Execution Failures.
* Git Notifications.
* Extension Updates.
* System Announcements.
* Provider Connection Status.

11.3 Backup dan Version History

* Autosave.
* Document History.
* Code History.
* Restore Previous Version.
* Diff Viewer.
* Deleted File Recovery.
* Recycle Bin.
* Project Backup.
* Crash Recovery.

Restore harus menampilkan preview dan tidak boleh diam-diam menghancurkan pekerjaan terbaru.

11.4 Settings dan Personalisasi

* Theme.
* Language.
* Notepad Settings.
* Code Editor Settings.
* AI Provider.
* AI Model.
* BYOK Configuration.
* Keyboard Shortcuts.
* Layout.
* Notifications.
* Storage.
* Sync.
* Privacy.
* Security.
* Import Configuration.
* Export Configuration.

11.5 Aksesibilitas

Target standar WCAG 2.2 AA.

Mencakup:

* Keyboard Accessibility.
* Screen Reader.
* Contrast.
* Adjustable Text.
* Visible Focus.
* Reduced Motion.
* Touch Target.
* Accessible Labels.
* Accessible Error Messages.

11.6 Help Center

Dokumentasi pengguna lengkap masuk Roadmap dan dikembangkan secara bertahap.

⸻

12. ADMIN DASHBOARD / OWNER CONTROL CENTER

12.1 Tujuan

Admin Dashboard adalah pusat kendali operasional produk.

Tujuannya memberikan kemampuan kepada pemilik untuk mengelola layanan, fitur, provider, infrastruktur, keamanan, dan keberlanjutan produk tanpa harus mengubah kode secara manual untuk setiap perubahan konfigurasi yang memang dapat dikelola secara administratif.

Admin Dashboard harus modular dan extensible agar fitur pengelolaan masa depan dapat ditambahkan tanpa merombak keseluruhan sistem.

Admin Dashboard bukan bagian dari User Workspace dan tidak boleh dapat diakses oleh pengguna biasa.

12.2 Kontrol Akses

Akses dibatasi untuk pemilik dan administrator yang diberi wewenang.

Persyaratan:

* Owner Role.
* Administrator Role.
* Role-Based Access Control (RBAC).
* Permission Management.
* Admin Authentication.
* Session Management.
* Audit Logs.
* Sensitive Action Confirmation.
* Privileged Access Protection.

Hak administrator harus dapat dibatasi berdasarkan tanggung jawab.

Tindakan sensitif harus tercatat.

12.3 Ringkasan Admin Dashboard

Halaman utama menampilkan ringkasan:

* Product Health.
* Active Users.
* Service Status.
* Built-in AI Status.
* BYOK Global Status.
* Provider Status.
* Storage Usage.
* Infrastructure Usage.
* Security Alerts.
* System Errors.
* Backup Status.
* Donation Summary.
* Maintenance Status.

Informasi harus berasal dari data sistem aktual, bukan angka simulasi.

12.4 Pengelolaan AI

Kontrol Built-in AI

* Master Built-in AI ON/OFF.
* AI Assistant ON/OFF.
* AI Editor ON/OFF.
* AI Agent ON/OFF.
* Provider Configuration.
* Model Configuration.
* Model Routing.
* Usage Limits.
* Rate Limits.
* Budget Limits.
* Cost Monitoring.
* Usage Analytics.
* Emergency Kill Switch.

Jika Built-in AI dinonaktifkan, BYOK tidak boleh ikut dinonaktifkan.

Kontrol BYOK Global

Admin Dashboard memiliki saklar global BYOK ON/OFF.

Jika ON:

* BYOK dapat digunakan pengguna.
* Pengguna dapat menghubungkan provider.
* Pengguna dapat mengatur model.
* Pengguna dapat mengelola API key sendiri.

Jika OFF:

* Pengguna tidak dapat mengaktifkan atau menggunakan layanan BYOK.
* Sistem menghentikan permintaan baru melalui BYOK.
* API key pribadi pengguna tidak boleh dibaca atau diambil oleh pemilik.
* Data konfigurasi pribadi tidak boleh dihapus hanya karena akses dinonaktifkan.
* Built-in AI tidak boleh otomatis menggantikan BYOK.

Pengaturan BYOK merupakan kontrol ketersediaan layanan, bukan kontrol atas kredensial pribadi pengguna.

Provider Management

* Provider Availability.
* Provider Enable/Disable.
* Provider Configuration.
* Provider Health.
* Provider Limits.
* Provider Error Monitoring.
* Provider Maintenance Status.

Konfigurasi provider Built-in AI dan provider BYOK harus tetap terpisah.

Model Management

* Model Availability.
* Model Qualification.
* Model Capability.
* Model Routing Rules.
* Model Restrictions.
* Model Deprecation.
* Model Health.

AI Monitoring

* Request Volume.
* Usage.
* Error Rate.
* Latency.
* Rate Limit Events.
* Budget Usage.
* Provider Availability.

Informasi penggunaan BYOK tidak boleh memberikan akses kepada pemilik terhadap isi API key atau data pribadi yang tidak diperlukan untuk operasional.

12.5 Pengelolaan Fitur

Admin dapat mengelola ketersediaan fitur produk secara global.

Kategori fitur:

Notepad

* Rich Text.
* Markdown.
* Plain Text.
* Import.
* Export.
* Document History.
* Image Insertion.

Code Editor

* Code Editor.
* IntelliSense.
* Code Navigation.
* Debugger.
* Terminal.
* Git.
* Project Explorer.
* Extensions.
* Plugins.

AI Features

* AI Assistant.
* AI Editor.
* AI Agent.
* AI Context.
* AI Task Execution.

Workspace Features

* Global Search.
* Notification Center.
* Backup.
* Version History.
* Collaboration.
* Mobile Features.

Setiap fitur dapat memiliki:

* Master Switch.
* Sub-feature Switch.
* Availability Status.
* Maintenance Status.
* Experimental Status.
* Permission Control.
* Rollout Control.

Penonaktifan fitur harus mempertimbangkan keselamatan data pengguna dan tidak boleh menghapus data atau pekerjaan yang sudah ada.

12.6 Pengelolaan Storage dan Cloud

Mengelola:

* Local Storage Policy.
* Built-in Cloud Storage.
* External Cloud Storage.
* Google Drive Integration.
* OneDrive Integration.
* Dropbox Integration.
* Nextcloud Integration.
* Sync Service.
* Backup.
* Recovery.
* Storage Monitoring.
* Storage Limits.
* Storage Health.

Kontrol global terhadap integrasi eksternal tidak boleh mengambil alih akun atau kredensial pribadi pengguna.

12.7 Pengelolaan Infrastruktur

Mengelola dan memantau:

* Hosting.
* Database.
* Cloud Storage.
* API Services.
* Bandwidth.
* Resource Usage.
* Background Jobs.
* Queue.
* Service Health.
* Free-tier Limits.
* Cost Monitoring.
* Infrastructure Alerts.

Admin harus mendapat peringatan ketika penggunaan mendekati batas layanan gratis.

Tidak boleh mengaktifkan layanan berbayar secara otomatis.

12.8 Pengelolaan Pengguna

Kemampuan yang direncanakan:

* User List.
* Account Status.
* Account Suspension.
* Account Recovery.
* Access Management.
* Role Assignment.
* Session Management.
* Security Events.
* Abuse Prevention.
* User Support.

Pengelolaan pengguna harus mengikuti kebijakan privasi dan perlindungan data.

Administrator tidak boleh memiliki akses bebas terhadap isi dokumen, kode, atau API key pribadi pengguna hanya karena memiliki akses Admin Dashboard.

12.9 Pengelolaan Keamanan

* Authentication Policy.
* Access Control.
* Permission Management.
* Rate Limiting.
* API Abuse Protection.
* Security Alerts.
* Audit Logs.
* Incident Management.
* Backup Verification.
* Data Retention Policy.
* Security Configuration.

12.10 Pengelolaan Integrasi

Mengelola integrasi eksternal:

* AI Providers.
* Cloud Storage Providers.
* GitHub.
* GitLab.
* Authentication Providers.
* Extension Marketplace.
* External Services.
* API Integrations.

Setiap integrasi harus memiliki status, konfigurasi, batas, dan informasi keamanan yang jelas.

12.11 Pengelolaan Sistem dan Pemeliharaan

* Maintenance Mode.
* Global Service Status.
* Feature Flags.
* Application Version.
* System Logs.
* Error Monitoring.
* Background Jobs.
* Scheduled Tasks.
* Backup Schedule.
* Recovery Tools.
* System Announcements.
* Maintenance Notifications.

12.12 Pengelolaan Komunitas dan Donasi

Admin dapat mengelola transparansi dukungan komunitas.

Mencakup:

* Donation Target.
* Donation Received.
* Donation History.
* Fund Usage.
* Hosting Expenses.
* Domain Expenses.
* Operational Expenses.
* Transparency Reports.

Donasi bersifat sukarela.

Donasi tidak memberikan hak istimewa, kuota tambahan, fitur eksklusif, atau akses khusus.

12.13 Analitik dan Pelaporan

Kemampuan masa depan:

* Product Usage Analytics.
* Feature Usage.
* Performance Analytics.
* Reliability Reports.
* Error Reports.
* Infrastructure Reports.
* AI Usage Reports.
* Storage Reports.
* Community Support Reports.

Pengumpulan data harus memperhatikan privasi dan prinsip data minimization.

12.14 Kemampuan Admin Masa Depan

Admin Dashboard dirancang agar dapat diperluas dengan:

* Multi-admin.
* Advanced RBAC.
* Admin Activity History.
* Advanced Analytics.
* Feature Rollout.
* A/B Testing.
* Localization Management.
* Plugin Approval.
* Extension Marketplace Moderation.
* API Management.
* Disaster Recovery.
* Compliance Management.
* Data Retention Management.
* Automated Alerts.
* Advanced Monitoring.
* System-wide Policy Management.

Fitur masa depan tidak otomatis menjadi bagian MVP.

12.15 Prinsip Pengendalian Admin

Setiap kontrol harus mengikuti prinsip:

1. Independent Control: pengaturan satu sistem tidak boleh mengubah sistem lain tanpa aturan eksplisit.
2. Least Privilege: administrator hanya mendapat hak yang diperlukan.
3. Auditability: tindakan administratif penting harus tercatat.
4. User Data Protection: kontrol layanan tidak memberikan akses bebas terhadap data pribadi.
5. No Silent Destruction: penonaktifan fitur tidak boleh menghapus data pengguna.
6. No Automatic Billing: tidak ada aktivasi layanan berbayar tanpa persetujuan pemilik.
7. Extensibility: struktur dapat dikembangkan untuk kebutuhan masa depan.

12.16 Klasifikasi Implementasi Admin Dashboard

MVP

* Secure Admin Access.
* Owner Role.
* Basic Admin Overview.
* Built-in AI Master ON/OFF.
* AI Assistant / Editor / Agent Controls.
* BYOK Global ON/OFF.
* Basic Provider Management.
* Basic Feature Management.
* Basic Infrastructure Monitoring.
* Basic User Management.
* Security Audit Logs.
* Maintenance Mode.

Future-Ready

* RBAC.
* Advanced Provider Routing.
* Advanced Feature Flags.
* Detailed Usage Monitoring.
* Storage Provider Management.
* Advanced Security Controls.
* Donation Reporting.

Roadmap

* Multi-admin Management.
* Advanced Analytics.
* A/B Testing.
* Plugin Approval.
* Advanced Compliance.
* Disaster Recovery Dashboard.
* Advanced Automation.
* Advanced System Policies.

⸻

13. STRATEGI BISNIS DAN KEBERLANJUTAN

13.1 Filosofi Bisnis Utama

Produk menggunakan prinsip:

Free First, BYOK Enabled, Community Supported.

Tujuannya menyediakan workspace profesional yang dapat digunakan semua orang tanpa kewajiban berlangganan atau membeli fitur.

Produk tidak menggunakan model Freemium/Premium sebagai strategi aktif.

13.2 Tanpa Langganan dan Penguncian Fitur

Strategi aktif tidak mencakup:

* Freemium.
* Premium.
* Personal Paid Plan.
* Professional Paid Plan.
* Subscription.
* Paid Feature Tier.
* AI Credits.
* In-app Advertising.

Seluruh fitur utama ditujukan tersedia bagi semua pengguna secara gratis.

Termasuk:

* Rich Text.
* Markdown.
* Plain Text.
* Code Editor.
* Project Management.
* Terminal.
* Debugger.
* Git.
* Extensions.
* BYOK.
* External Cloud Storage.
* Import dan Export.

Ketersediaan teknis dapat bergantung pada dukungan runtime, provider eksternal, kapasitas infrastruktur, dan ketentuan layanan, tetapi tidak boleh dibatasi secara sengaja untuk memaksa pembayaran.

13.3 Keberlanjutan Built-in AI

Built-in AI merupakan kemampuan opsional yang penyediaan dan aktivasi layanannya ditentukan pemilik.

Ketentuan:

* Built-in AI dapat tetap OFF pada tahap awal.
* Pemilik tidak diwajibkan menyediakan kuota API.
* Pemilik dapat mengaktifkan atau menonaktifkannya.
* Pemilik menentukan provider, model, dan batas anggaran.
* Jika aktif, penggunaan harus dikendalikan berdasarkan biaya aktual.
* Tidak ada penagihan otomatis tanpa persetujuan pemilik.

BYOK tetap tersedia secara independen sesuai status globalnya.

13.4 Tanggung Jawab Biaya BYOK

Pengguna menggunakan API key miliknya sendiri.

Biaya penggunaan API menjadi tanggung jawab pengguna sesuai ketentuan provider.

Produk harus menjelaskan hal ini sebelum pengguna mengaktifkan koneksi provider.

Tidak ada kewajiban menggunakan Built-in AI.

13.5 Donasi Komunitas

Keberlanjutan produk dapat didukung melalui donasi komunitas.

Karakteristik:

* Sukarela.
* Tidak wajib.
* Dapat berupa donasi satu kali.
* Dapat dilakukan lebih dari satu kali.
* Tidak ada kewajiban pembayaran berulang.
* Tidak memberikan fitur tambahan.
* Tidak memberikan kuota khusus.
* Tidak memberikan hak istimewa.
* Tidak memengaruhi akses produk.

Donasi dapat digunakan untuk:

* Hosting.
* Domain.
* Database.
* Storage.
* Bandwidth.
* Keamanan.
* Operasional.
* Pemeliharaan.

13.6 Transparansi Donasi

Produk dapat menyediakan informasi:

* Target donasi.
* Dana diterima.
* Penggunaan dana.
* Pengeluaran operasional.
* Kebutuhan infrastruktur.
* Laporan transparansi.

Informasi harus akurat dan tidak boleh menggunakan angka simulasi seolah-olah merupakan transaksi nyata.

13.7 Prinsip Pengelolaan Biaya

Jika biaya operasional muncul:

1. Evaluasi penggunaan aktual.
2. Optimalkan resource.
3. Evaluasi layanan gratis yang sesuai.
4. Kurangi penggunaan yang tidak diperlukan.
5. Pertimbangkan kontribusi komunitas.
6. Evaluasi alternatif infrastruktur.
7. Minta persetujuan pemilik sebelum mengaktifkan layanan berbayar.

Tidak boleh ada:

* Auto-upgrade.
* Automatic Billing.
* Paid Fallback.
* Aktivasi layanan berbayar tanpa izin.
* Penguncian data akibat tidak berlangganan.

13.8 Fleksibilitas Bisnis Masa Depan

Arsitektur dapat disiapkan agar perubahan strategi di masa depan tidak membutuhkan pembangunan ulang seluruh sistem.

Namun, sistem pembayaran, langganan, monetisasi, dan pembatasan paket tidak menjadi bagian strategi aktif atau MVP.

Perubahan strategi bisnis harus memerlukan keputusan dan persetujuan baru.

⸻

14. STRATEGI PENGEMBANGAN

14.1 Lingkungan Pengembangan Utama

Freebuff menjadi lingkungan pengembangan utama.

OpenHands menjadi alternatif platform pengembangan.

Produk harus dirancang agar tidak terkunci pada satu platform coding agent.

14.2 Kebijakan Pengembangan Tanpa Biaya

Target biaya Rp0 berlaku untuk Development AI dan infrastruktur yang digunakan dalam proses pengembangan. Biaya Product AI dan operasional produk diatur terpisah sesuai persetujuan Owner serta persetujuan pengguna yang relevan; tidak ada layanan berbayar atau billing otomatis.

Strategi:

* Menggunakan free tier yang memenuhi ketentuan.
* Memprioritaskan layanan yang tidak memerlukan kartu pembayaran.
* Menonaktifkan billing dan paid fallback jika memungkinkan.
* Menghindari layanan pay-as-you-go.
* Memeriksa ketentuan setiap provider.
* Menggunakan penyimpanan dan eksekusi lokal jika memungkinkan.
* Menunda fitur yang tidak dapat dibangun secara aman tanpa biaya.

Tidak boleh mengasumsikan bahwa free tier selalu tersedia, tidak terbatas, atau cocok untuk penggunaan publik.

14.3 Git dan Dokumentasi Proyek

Git dan dokumentasi proyek terstruktur wajib digunakan sejak hari pertama.

Git menjadi sumber kebenaran kode.

Dokumentasi repository menjadi sumber kebenaran keputusan, spesifikasi, dan progres proyek.

Dokumentasi harus mudah dipahami, terstruktur, dan dapat digunakan lintas AI coding agent.

14.4 AI Development Skills

Menyiapkan library skill yang dapat digunakan lintas AI coding agent:

* Product Architect.
* Senior Software Engineer.
* Frontend / UIUX Engineer.
* Backend / Database Engineer.
* AI Integration Engineer.
* Security Engineer.
* QA / Testing Engineer.
* Code Reviewer.
* Development Handoff.

14.5 Project Knowledge Base

Dokumentasi checkpoint minimal:

* PROJECT_STATE.md
* ARCHITECTURE.md
* IMPLEMENTATION_STATUS.md
* TASK_LOG.md
* KNOWN_ISSUES.md
* NEXT_TASK.md
* CHANGELOG.md

Dokumentasi dapat diperluas sesuai kebutuhan.

14.6 Handoff dan Recovery

Ketika berpindah model, agent, platform, atau melanjutkan setelah jeda:

1. Agent membaca dokumentasi yang relevan.
2. Agent memeriksa repository aktual.
3. Agent mencocokkan dokumentasi dengan kode.
4. Agent mengidentifikasi pekerjaan yang selesai dan belum selesai.
5. Agent mengidentifikasi masalah yang belum terselesaikan.
6. Agent melanjutkan tanpa mengulang pekerjaan yang sudah terverifikasi.

14.7 Pengembangan Bertahap

Produk dikembangkan secara bertahap.

Setiap fase wajib:

* Memiliki ruang lingkup.
* Memiliki acceptance criteria.
* Dibangun.
* Diuji.
* Direview.
* Didokumentasikan.
* Memiliki checkpoint.
* Mendapat persetujuan sebelum fase berikutnya.

14.8 Pengembangan Berorientasi Kualitas

Tidak ada fitur yang dinyatakan selesai hanya karena kode berhasil dibuat.

Harus tersedia bukti bahwa fitur bekerja sesuai spesifikasi.

Pengujian mencakup:

* Functional Testing.
* Integration Testing.
* Security Testing.
* Performance Testing.
* Regression Testing.
* Compatibility Testing.
* User Acceptance Testing.

14.9 Pengelolaan Ruang Lingkup dan Perubahan

* Setiap fitur memiliki spesifikasi.
* Perubahan dicatat.
* Dampak perubahan dianalisis.
* Perubahan arsitektur memerlukan persetujuan.
* Fitur baru yang belum disetujui masuk backlog.
* AI tidak boleh mengubah keputusan strategis secara sepihak.

14.10 Pengelolaan Dokumentasi dengan Bantuan AI

AI menjadi pembuat dan pemelihara utama dokumentasi.

Namun:

* Dokumentasi harus sesuai kode aktual.
* Hasil pengujian harus berdasarkan bukti.
* AI tidak boleh mengarang fitur.
* Perubahan keputusan penting memerlukan persetujuan.
* Dokumentasi disimpan dalam Git.

14.11 Pengembangan Hemat Konteks

Pengembangan harus menggunakan pendekatan hemat konteks.

Prinsip:

* Prompt modular.
* Tahapan implementasi terpisah.
* Checkpoint.
* Dokumentasi mandiri.
* Handoff antar-model.
* Verifikasi hasil sebelum melanjutkan.

Tujuannya menjaga kesinambungan pekerjaan meskipun model, agent, atau platform mengalami batas penggunaan.

⸻

15. STRATEGI RILIS

15.1 Rilis Produk Bertahap

Satu produk terpadu dikembangkan dan dirilis secara bertahap.

Fase:

1. Foundation Release.
2. Core Editor Release.
3. AI Integration Release.
4. Advanced Development Release.
5. Professional Readiness Release.

Setiap fase harus memenuhi kriteria penerimaan.

15.2 Saluran Rilis

Urutan:

Private Alpha → Public Beta → Stable Release

Setiap tahap memiliki standar kelulusan tersendiri.

15.3 Kompatibilitas

Pengujian mencakup:

* Desktop.
* Tablet.
* Smartphone.
* Chrome.
* Edge.
* Firefox.
* Safari.
* Safari iOS.
* PWA pada platform yang mendukung.

15.4 Kesiapan Peluncuran Publik

Sebelum membuka produk untuk umum, evaluasi:

* Kesiapan hosting.
* Perkiraan biaya operasional.
* Kapasitas penyimpanan.
* Bandwidth.
* Database.
* Keamanan.
* Isolasi pengguna.
* Biaya Built-in AI jika diaktifkan.
* Biaya eksekusi kode.
* Backup.
* Disaster Recovery.
* Monitoring.
* Dukungan pengguna.
* Admin Dashboard.
* Transparansi donasi.
* Kesiapan integrasi eksternal.

Tidak ada layanan berbayar yang boleh diaktifkan sebelum biaya, batas, risiko, dan penggunaannya disetujui pemilik.

⸻

16. METRIK KEBERHASILAN PRODUK

16.1 North Star Metric

Successful Work Sessions

Sesi kerja ketika pengguna berhasil menyelesaikan pekerjaan yang dimaksud tanpa kehilangan data atau mengalami hambatan kritis.

16.2 Metrik Pendukung

* Performance.
* Reliability.
* Data Safety.
* Synchronization.
* Usability.
* AI Quality.
* Agent Safety.
* Accessibility.
* Mobile Experience.
* User Satisfaction.
* Infrastructure Cost Efficiency.
* Feature Reliability.
* Storage Reliability.
* Security.

16.3 Tingkat Target

Setiap metrik memiliki tiga tingkat:

1. Release Gate — standar minimum sebelum rilis.
2. Quality Target — sasaran kualitas selama pengembangan.
3. Long-Term Target — sasaran jangka panjang.

Target numerik ditentukan berdasarkan baseline, pengujian, dan data relevan, bukan angka sembarangan.

Pengukuran tidak boleh menggunakan metode yang melanggar privasi.

⸻

17. PEMELIHARAAN DAN PENINGKATAN BERKELANJUTAN

Produk terus dipelihara setelah Stable Release.

Prioritas:

1. Keamanan.
2. Perlindungan dan pemulihan data.
3. Perbaikan bug.
4. Stabilitas dan performa.
5. Kompatibilitas.
6. Pengalaman pengguna.
7. Efisiensi infrastruktur dan biaya.
8. Kualitas AI.
9. Pengembangan fitur baru.

Pemeliharaan mencakup:

* Security Updates.
* Dependency Updates.
* Bug Fixes.
* Performance Optimization.
* Backup Verification.
* Recovery Testing.
* Monitoring.
* Incident Response.
* Documentation Updates.
* Compatibility Testing.

⸻

18. MVP DAN ROADMAP

18.1 MVP — Fondasi Produk

MVP mencakup fondasi produk:

* User Workspace.
* User Settings.
* Basic Admin Dashboard.
* Authentication.
* Guest Mode.
* Professional Notepad dengan tiga mode.
* Professional Code Editor.
* AI Assistant.
* AI Editor.
* AI Agent dengan kemampuan sesuai kelayakan runtime.
* Built-in AI dan BYOK dengan pemisahan arsitektur.
* BYOK Global ON/OFF.
* Built-in AI Master ON/OFF.
* Basic Provider Management.
* File Management.
* Project Management.
* Local Storage.
* Real-Time Sync lintas perangkat untuk akun yang sama, termasuk offline queue dan conflict handling.
* External Cloud Storage wajib: Google Drive, OneDrive, Dropbox, dan Nextcloud; masing-masing mendukung Encrypted Workspace Storage serta General External File Access sesuai kemampuan API yang diverifikasi.
* E2EE client-side untuk seluruh konten workspace, termasuk key lifecycle dan AI consent boundary.
* Basic Collaboration dengan E2EE.
* Security Foundation.
* Backup.
* Version History.
* Import dan Export.
* Testing.
* Deployment.

Selama pembangunan, pendekatan Rp0 diprioritaskan untuk Development AI dan infrastruktur pengembangan. Biaya Product AI dan operasional produk mengikuti kebijakan masing-masing serta tidak boleh diaktifkan secara berbayar tanpa persetujuan yang relevan.

Fitur yang membutuhkan infrastruktur khusus harus memiliki desain keamanan dan kelayakan biaya sebelum implementasi.

Fitur yang tidak dapat disediakan secara aman dengan sumber daya gratis dapat menggunakan pendekatan lokal, browser-based, atau ditunda sampai infrastruktur tersedia.

18.2 Admin Dashboard MVP

Admin Dashboard MVP mencakup:

* Owner Authentication.
* Owner Role.
* Basic Admin Overview.
* Built-in AI Master ON/OFF.
* AI Assistant / Editor / Agent Controls.
* BYOK Global ON/OFF.
* Basic Provider Management.
* Basic Feature Management.
* Basic Infrastructure Monitoring.
* Basic User Management.
* Basic Security Audit Logs.
* Maintenance Mode.

18.3 Roadmap

Fitur yang ditunda atau dikembangkan secara bertahap:

Notepad

* Rich Text Image Insertion.
* Markdown Image Insertion.
* Mode Conversion.
* Advanced PDF Editing.
* DOCX Editing.
* XLSX Editing.
* Spreadsheet Viewer.
* Data Viewer.

Collaboration

* Advanced simultaneous editing.
* Shared cursors, selections, dan presence.
* Advanced collaboration workflows dan permission di luar Owner/Editor/Viewer.

Storage

* Advanced Cloud Features.
* Advanced External Storage capabilities di luar dua mode wajib MVP, setelah dukungan API dan keamanan diverifikasi.
* Advanced Backup.
* Advanced Recovery.
* Advanced Sync.

Code Editor

* Advanced language services dan LSP.
* Terminal dan runtime sandbox.
* Debugger dan debugging workflows.
* Git integration.
* Extension framework dan marketplace.
* Advanced runtime support.

AI

* Advanced Agent Automation.
* Advanced Model Qualification.
* Advanced Routing.
* Advanced Usage Analytics.

Admin Dashboard

* Multi-admin.
* Advanced RBAC.
* Advanced Analytics.
* A/B Testing.
* Plugin Approval.
* Advanced Security Management.
* Disaster Recovery Dashboard.
* Advanced System Automation.

Produk

* Help Center Lengkap.
* Native Desktop Application.

Tidak ada roadmap pembayaran, langganan, atau AI Credits dalam strategi aktif.

⸻

19. PRINSIP PENGALAMAN PRODUK

Seluruh keputusan produk harus mengikuti prinsip:

1. User First — kebutuhan pengguna menjadi prioritas.
2. AI-Assisted, Human-Controlled — AI membantu, pengguna tetap memegang kendali.
3. Professional by Design — kualitas pengalaman setara alat profesional.
4. Simple to Start, Powerful to Use — mudah dimulai, mendalam saat digunakan.
5. Performance Matters — responsivitas dan efisiensi merupakan bagian dari kualitas.
6. Privacy by Design — privasi dibangun sejak awal.
7. Reliable Everywhere — pekerjaan tetap aman di berbagai perangkat dan kondisi koneksi.
8. Free First — fitur utama tidak dikunci di balik pembayaran.
9. User-Owned Data — pengguna memiliki kendali atas data dan hasil pekerjaannya.
10. Extensible by Design — sistem dapat berkembang tanpa pembangunan ulang keseluruhan produk.

⸻

20. KOMITMEN PRODUK

Produk ini dibangun dengan komitmen:

* Profesional, bukan sekadar demonstrasi AI.
* Terintegrasi, bukan kumpulan alat yang terpisah.
* AI-First, tetapi tetap dapat digunakan tanpa AI.
* Built-in AI, BYOK, dan Development AI merupakan lingkungan yang terpisah.
* Pemilik memiliki kendali atas layanan Built-in AI.
* Pengguna memiliki kendali atas API key dan konfigurasi BYOK.
* Pemilik dapat mengendalikan ketersediaan BYOK secara global tanpa mengambil alih kredensial pengguna.
* Aman, transparan, dan memberikan kendali kepada pengguna.
* Berfungsi di desktop dan perangkat mobile.
* Memiliki pengalaman mobile yang dirancang khusus.
* Dapat berkembang tanpa harus membangun ulang seluruh sistem.
* Memiliki standar kualitas dan pengujian yang nyata.
* Tidak mengunci pengembangan pada satu AI coding agent, satu model, atau satu platform.
* Dapat dikembangkan dengan target biaya Rp0 untuk Development AI dan infrastruktur pengembangan; pemilihan Product AI serta biaya operasional produk diatur secara terpisah.
* Mengutamakan fitur gratis bagi semua pengguna.
* Tidak menggunakan iklan.
* Tidak mewajibkan langganan atau pembayaran.
* Dapat didukung melalui donasi sukarela dan transparan.
* Menjaga data dan pekerjaan pengguna tetap dapat diakses tanpa ketergantungan pada langganan.
* Memiliki Admin Dashboard yang dapat dikembangkan mengikuti kebutuhan produk.
* Mengutamakan keberlanjutan, keamanan, dan kenyamanan pengguna.

Dokumen ini menjadi landasan strategis bagi pengembangan:

1. Product Requirements Document (PRD).
2. Technical Architecture.
3. UI/UX Specification.
4. Development Master Prompt.
5. AI Skills Library.
6. Modular Development Prompts.
7. QA & Acceptance Criteria.
8. Release Planning.
9. Admin Dashboard Specification.

Dokumen ini menetapkan visi, prinsip, ruang lingkup produk, dan strategi.

Detail implementasi, pemilihan teknologi, kelayakan infrastruktur, kapasitas layanan, keamanan teknis, dan spesifikasi operasional dijelaskan lebih lanjut dalam dokumen turunannya.

Setiap perubahan strategis harus ditinjau terlebih dahulu agar dokumen turunan dan implementasi produk tetap konsisten dengan arah produk.

⸻

21. BASELINE WAJIB MVP

Persyaratan ini wajib MVP dan mengesampingkan redaksi lama yang menyebutnya kandidat, opsional, evaluasi, atau roadmap.

E2EE: Client-side end-to-end encryption wajib melindungi seluruh konten Notepad (Rich Text, Markdown, Plain Text), isi kode, dokumen/file/attachment workspace, saved AI conversations/prompts/context/outputs, serta konten/komentar/diskusi kolaborasi. TLS dan encryption-at-rest bukan pengganti E2EE. Server hanya boleh memproses metadata minimum untuk autentikasi, otorisasi, routing, dan sync; jenis, tujuan, retensi, dan akses metadata harus didokumentasikan dan diminimalkan. Server tidak boleh menyimpan plaintext content key atau menerima plaintext konten pada jalur storage/sync normal.

Key lifecycle wajib dirancang dan diuji: identity/device keys, enrollment multi-device, key wrapping, device revocation, rotation, recovery, history, search/indexing, backup/restore, dan kolaborasi. Kehilangan seluruh recovery material dapat membuat data tidak dapat dipulihkan; jelaskan trade-off tanpa backdoor Owner/Admin. Jangan klaim E2EE sebelum lifecycle diuji.

AI boundary: sebelum plaintext dari konten E2EE dikirim ke Built-in AI atau BYOK provider, jelaskan resource/scope, provider/model penerima, tujuan, dan implikasi privasi; minta otorisasi eksplisit pengguna untuk request tersebut. Tidak ada dekripsi, indexing, logging, retry, fallback, atau transmisi plaintext diam-diam. BYOK key tidak pernah dibagikan.

Real-Time Sync: lintas perangkat untuk akun yang sama wajib MVP. Online changes sync otomatis berdasarkan acknowledgement aktual. Offline editing tetap tersedia; perubahan disimpan lokal dan antre dalam queue. Gunakan operation identity/idempotent retry serta version/concurrency control. Konflik harus dideteksi dan diselesaikan eksplisit; no silent overwrite, no data loss, no false Synced state. Payload konten tetap E2EE.

Basic Collaboration: share/invite, Viewer dan Editor roles, permission enforcement, sync konten bersama, member management, dan revocation wajib MVP. Setiap document/workspace memiliki content key unik yang dibungkus untuk setiap collaborator berwenang. Server hanya menyimpan encrypted content dan encrypted key envelopes. Viewer read-only; Editor dapat mengubah sesuai izin. Revocation memerlukan key rotation untuk konten berikutnya. Jelaskan bahwa salinan yang telah diunduh/didekripsi sebelumnya tidak dapat dihapus jarak jauh. Advanced simultaneous editing, cursors, selections, presence, dan co-editing penuh adalah roadmap.

External Cloud Storage: Google Drive, OneDrive, Dropbox, dan Nextcloud wajib MVP dengan dua mode. A. Encrypted Workspace Storage: client mengenkripsi konten workspace sebelum upload. B. General External File Access: akses file umum sesuai OAuth scopes/API provider. File biasa pada mode B dapat plaintext di provider kecuali pengguna eksplisit memilih alur enkripsi. E2EE produk tidak otomatis melindungi seluruh external drive; provider bertanggung jawab atas infrastruktur/keamanan akun/provider. Dokumentasikan scopes, metadata exposure, API limits, format, sync semantics, unsupported operations, dan konflik. Jangan klaim integrasi teruji sebelum diuji pada provider nyata.