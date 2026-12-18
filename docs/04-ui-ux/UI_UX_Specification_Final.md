SPESIFIKASI UI/UX (UI/UX SPECIFICATION)

Tujuan Dokumen

Dokumen ini menetapkan arah visual, sistem desain, struktur antarmuka, pola interaksi, pengalaman lintas perangkat, aksesibilitas, serta kriteria penerimaan UI/UX produk. Dokumen menjadi acuan bagi desain visual, implementasi frontend, pengujian usability, dan proses handoff kepada tim pengembangan.

Spesifikasi ini merupakan dokumen turunan yang diselaraskan dengan Product Vision & Strategy, PRD, dan Technical Architecture. Hierarki acuan dan kewenangannya adalah:

1. Product Vision & Strategy: otoritas tertinggi untuk arah, visi, strategi, filosofi, dan komitmen produk.
2. PRD: menerjemahkan Product Vision menjadi ruang lingkup, kebutuhan, dan persyaratan produk.
3. Technical Architecture: menetapkan keputusan, rancangan, dan batasan implementasi teknis yang mendukung Product Vision dan PRD.
4. UI/UX Specification: menerjemahkan keputusan pada dokumen di atas menjadi rancangan antarmuka, interaksi, dan pengalaman pengguna.
5. Development dan QA: melaksanakan implementasi serta menyediakan bukti verifikasi dan pengujian.

Dokumen turunan tidak boleh secara sepihak mengubah atau mengesampingkan keputusan dokumen yang lebih tinggi. Jika ditemukan konflik atau kebutuhan perubahan, catat dampaknya dan ajukan kepada Owner untuk persetujuan sebelum mengubah keputusan sumber. UI/UX Specification tidak menciptakan kebijakan produk baru.

Prinsip Produk yang Harus Tercermin dalam UI

* Produk adalah satu workspace terpadu untuk menulis, coding, dan bekerja dengan AI.
* Notepad dan Code Editor merupakan alat profesional yang tetap berfungsi tanpa AI.
* AI membantu pengguna, tetapi tidak mengambil alih kendali atau mengubah dokumen secara diam-diam.
* Data pengguna harus tetap dapat diakses dan dikelola; status penyimpanan dan sinkronisasi harus transparan.
* Tidak ada paywall, fitur berbayar, subscription, iklan, atau dorongan upgrade.
* Built-in AI dan BYOK harus terlihat sebagai dua sistem yang berbeda.
* Pengalaman desktop dan mobile dirancang sesuai karakter perangkat masing-masing.

1. Design Philosophy & Visual Direction

1.1 Design Direction

Arah visual utama adalah Premium Modern — Professional Neutral: bersih, matang, fokus, efisien, dan nyaman untuk penggunaan profesional dalam waktu lama.

Inspirasi prinsip:

* Linear: konsistensi komponen, hierarki visual, dan kepadatan informasi.
* Raycast: command palette, pencarian cepat, dan interaksi berbasis keyboard.
* Zed: pengalaman editor yang fokus, responsif, dan minim gangguan.

Referensi tersebut hanya menjadi inspirasi kualitas dan pola interaksi. Produk tidak boleh menyalin identitas visual, layout khas, aset, atau detail proprietari produk lain.

1.2 Karakter Visual

* Minimalis tetapi fungsional; ruang kosong digunakan untuk memperjelas fokus, bukan mengurangi kemampuan.
* Permukaan datar dengan border halus dan elevasi seperlunya.
* Tipografi jelas dan hierarki informasi konsisten.
* Ikon sederhana, konsisten, dan mudah dikenali.
* Animasi singkat dan fungsional; tidak menghambat pekerjaan.
* Kontrol editor dan coding memiliki kepadatan yang memadai untuk pekerjaan profesional.
* Informasi penting seperti status file, sinkronisasi, error, dan perubahan yang belum disimpan harus mudah ditemukan.

1.3 Tema dan Kepadatan

* Dark adalah tema default.
* Light dan System tersedia.
* Preferensi tema disimpan per pengguna/perangkat sesuai mekanisme penyimpanan aplikasi.
* Tema harus diterapkan sebelum konten utama tampil untuk mencegah flash tema yang salah.
* Sediakan dua pilihan kepadatan: Comfortable dan Compact.
* Pengguna dapat mengubah tema dan kepadatan kapan saja.

1.4 Tipografi

* UI: Inter atau sans-serif setara.
* Editor/code: JetBrains Mono atau monospace setara.
* Ukuran, line-height, dan bobot harus memiliki skala konsisten.
* Teks isi tidak boleh terlalu kecil; informasi sekunder tetap terbaca.
* Font editor dapat diatur pengguna secara terpisah dari font UI.

1.5 Hal yang Harus Dihindari

* Dashboard generik yang dipenuhi kartu dekoratif.
* Gradien berlebihan, glassmorphism berat, bayangan tebal, dan animasi dekoratif.
* Radius berlebihan pada semua elemen.
* Tampilan menyerupai sistem operasi lama/Windows 98.
* Sidebar atau toolbar yang memakan terlalu banyak ruang kerja.
* Warna status yang digunakan sebagai dekorasi.
* Menampilkan AI sebagai pusat yang mengalahkan fungsi Notepad dan Code Editor.

Design Decisions

ID	Keputusan
UX-001	Premium Modern — Professional Neutral
UX-002	Dark sebagai tema default
UX-003	Light dan System tersedia
UX-004	Linear, Raycast, dan Zed sebagai inspirasi, bukan salinan
UX-005	Minimalis tetapi tetap fungsional
UX-006	Flat surfaces dan subtle borders
UX-007	Inter untuk UI; JetBrains Mono untuk editor
UX-008	Comfortable dan Compact density
UX-009	Desktop dan mobile memiliki pengalaman yang dirancang secara khusus
UX-010	Menghindari kompleksitas visual yang tidak memberi nilai

2. Design System & Design Tokens

2.1 Token Architecture

Semua warna, tipografi, jarak, radius, border, elevasi, dan motion harus menggunakan design tokens terpusat. Komponen tidak boleh menyebarkan nilai warna atau spacing secara acak.

Token dibagi menjadi:

1. Primitive tokens: nilai dasar seperti warna, ukuran, dan skala.
2. Semantic tokens: arti penggunaan seperti background, text, border, danger.
3. Component tokens: penyesuaian khusus komponen bila diperlukan.

Tema Light dan Dark harus menggunakan semantic token yang sama dengan nilai berbeda.

2.2 Color Tokens

Dark Theme — Baseline

Token	Nilai	Penggunaan
background	#0D1117	Latar aplikasi
sidebar	#11161E	Sidebar/navigation
toolbar	#161B22	Header dan toolbar
surface	#1C2330	Panel dan surface sekunder
surface-elevated	#222B38	Popover, menu, dialog
text-primary	#E6EDF3	Teks utama
text-secondary	#8B949E	Teks sekunder
border	#30363D	Garis pemisah
accent	#6C9EFF	Aksi utama dan fokus
success	#3FB950	Berhasil/tersimpan
warning	#D29922	Peringatan
error	#F85149	Error/destructive
info	#58A6FF	Informasi

Nilai ini merupakan baseline awal dan dapat disempurnakan melalui contrast testing. Jangan mengubah makna semantik token antarfitur.

Light Theme

Light theme harus dirancang sebagai tema penuh, bukan sekadar membalik warna Dark. Gunakan latar netral terang, surface putih/abu-abu sangat muda, teks gelap dengan kontras memadai, border lembut, dan accent yang tetap jelas. Nilai final wajib diverifikasi dengan pengujian kontras WCAG sebelum rilis.

2.3 Typography Tokens

Skala awal:

* text-xs: metadata dan label kecil.
* text-sm: kontrol sekunder dan teks pendukung.
* text-base: teks UI utama.
* text-lg: judul panel atau bagian.
* text-xl dan seterusnya: heading halaman yang jarang digunakan.

Bobot:

* Regular untuk isi.
* Medium untuk label dan kontrol.
* Semibold untuk judul dan penekanan.
* Bold digunakan terbatas.

Editor memiliki pengaturan font family, font size, line height, dan ligature tersendiri.

2.4 Spacing and Sizing

Gunakan basis spacing 4 px. Skala yang disarankan: 4, 8, 12, 16, 20, 24, 32, 40, dan 48 px.

* Tinggi kontrol desktop umumnya 28–36 px sesuai kepadatan.
* Target sentuh mobile minimal 40–44 px.
* Jarak antarkelompok kontrol harus lebih besar daripada jarak dalam satu kelompok.
* Panel editor memprioritaskan area kerja dibanding dekorasi.

2.5 Radius, Border, Elevation

* Radius kecil untuk input, tombol, dan tab.
* Radius sedang untuk dialog, popover, dan panel yang memang membutuhkan pemisahan.
* Border 1 px sebagai pemisah utama.
* Shadow hanya untuk elemen overlay yang perlu terangkat dari konten.
* Jangan memberi shadow pada setiap panel.

2.6 Iconography

* Gunakan satu keluarga ikon konsisten, misalnya Lucide.
* Ikon harus memiliki ukuran dan stroke konsisten.
* Ikon tanpa label harus memiliki tooltip pada desktop dan accessible name.
* Jangan mengandalkan warna atau ikon saja untuk menyampaikan status.

2.7 Motion

* Transisi cepat dan tidak mengganggu, umumnya sekitar 100–200 ms.
* Animasi digunakan untuk perubahan state, membuka panel, atau feedback aksi.
* Hormati preferensi reduced motion.
* Tidak boleh ada animasi yang menghalangi input atau mengurangi responsivitas editor.

2.8 Component States

Setiap komponen interaktif wajib memiliki state:

* Default.
* Hover (untuk perangkat yang mendukung).
* Focus-visible.
* Active/pressed.
* Selected.
* Disabled.
* Loading bila relevan.
* Error/invalid bila relevan.

3. Application Shell & Global Navigation

3.1 Struktur Aplikasi

Aplikasi memiliki tiga area dengan batas akses yang jelas:

1. User Workspace: area kerja utama pengguna.
2. User Settings: pengaturan akun dan preferensi pengguna.
3. Admin Dashboard / Owner Control Center: pengelolaan operasional produk oleh Owner/admin berwenang.

Admin Dashboard tidak boleh tercampur dengan navigasi kerja harian pengguna dan tidak memberi akses otomatis ke isi dokumen privat atau API key BYOK.

3.2 Desktop Shell

Komposisi utama:

* App header/top bar.
* Sidebar utama yang dapat diciutkan.
* Main workspace.
* Panel kontekstual yang dapat dibuka sesuai kebutuhan.
* Status area untuk status dokumen, sinkronisasi, atau aktivitas relevan.

Header dapat memuat:

* Identitas produk.
* Workspace/project switcher bila relevan.
* Global search/command palette.
* Tombol quick action.
* Status koneksi/sinkronisasi.
* Bantuan dan profil pengguna.

Sidebar utama:

* Home.
* Notepad.
* Code Editor.
* Projects.
* Files/Explorer.
* Favorites.
* Recent.
* AI Workspace.
* Settings.

Admin Dashboard hanya ditampilkan kepada role yang berwenang.

3.3 Navigation Behavior

* Navigasi harus konsisten dan mempertahankan konteks ketika pengguna berpindah area.
* Item aktif harus jelas tanpa menggunakan warna mencolok secara berlebihan.
* Sidebar dapat diciutkan pada desktop.
* Pengguna dapat membuka beberapa dokumen/tab tanpa kehilangan state.
* Navigasi tidak boleh membuang perubahan yang belum tersimpan.
* Jika perpindahan berisiko kehilangan perubahan, tampilkan konfirmasi atau lakukan penyimpanan lokal terlebih dahulu.

3.4 Global Search and Command Palette

Command palette menjadi jalur cepat untuk:

* Membuka dokumen/proyek.
* Membuat dokumen/file/proyek.
* Berpindah mode Notepad.
* Menjalankan perintah editor.
* Membuka pengaturan.
* Mencari perintah dan fitur.
* Mengakses aksi AI yang diizinkan.

Sediakan shortcut yang lazim, misalnya Ctrl/Cmd+K untuk command palette. Shortcut harus dapat dilihat dan tidak bertabrakan dengan shortcut editor penting.

3.5 Tabs

* Tab menampilkan nama dokumen dan indikator perubahan belum tersimpan.
* Tab mendukung close, reorder, dan context menu.
* Context menu dapat menyediakan rename, close, close others, close to right, dan reveal in explorer sesuai konteks.
* Tab yang memiliki perubahan belum tersimpan harus dilindungi.
* Restore tab/session dilakukan sesuai preferensi pengguna dan kemampuan perangkat.

4. Home Dashboard

4.1 Tujuan

Home menjadi titik masuk yang membantu pengguna melanjutkan pekerjaan, bukan dashboard analitik yang penuh dekorasi.

4.2 Komponen Utama

* Area quick prompt/AI entry, dengan label jelas bahwa AI bersifat opsional.
* Quick actions: New Note, New Markdown, New Plain Text, New Code File, New Project, Open File.
* Recent documents dan recent projects.
* Favorites.
* Workspace overview yang ringkas.
* Status penyimpanan/sinkronisasi yang relevan.
* AI Activity Center atau ringkasan aktivitas AI bila fitur AI digunakan.

4.3 Behavior

* Recent dan Favorites harus mencerminkan data pengguna yang benar.
* Empty state memberi tindakan awal yang jelas.
* Home tidak boleh menampilkan status AI seolah aktif bila Built-in AI dan BYOK tidak tersedia/diaktifkan.
* Pengguna dapat memulai pekerjaan tanpa mengonfigurasi AI.
* Konten Home dapat disederhanakan dan tidak boleh menghalangi akses cepat ke editor.

5. Notepad UI/UX

Notepad menyediakan tiga mode profesional: Rich Text, Markdown, dan Plain Text.

5.1 Shared Document Shell

Semua mode berbagi:

* Judul dokumen yang dapat diedit.
* Status dokumen/penyimpanan.
* Tab dan navigasi dokumen.
* Undo/redo sesuai kemampuan editor.
* Find/search.
* Informasi jumlah kata/karakter bila relevan.
* Menu dokumen untuk export, duplicate, rename, move, dan delete.
* Indikator offline, sync, error, atau conflict.

Perubahan harus disimpan secara lokal secepat mungkin. Sinkronisasi cloud berjalan terpisah dan tidak boleh membuat editor terasa terkunci.

5.2 Rich Text Mode

Toolbar

Kelompok kontrol:

* Undo/redo.
* Paragraph style dan heading H1–H6.
* Font family/size bila didukung.
* Bold, italic, underline, strikethrough.
* Text color dan highlight.
* Bulleted list, numbered list, checklist.
* Alignment dan indentation.
* Blockquote dan divider.
* Insert/edit link.
* Insert/manage table.
* Find/replace.
* More actions untuk fitur yang jarang digunakan.

Toolbar harus responsif terhadap lebar viewport. Pada layar kecil, kelompok sekunder dipindahkan ke overflow menu.

Editing Behavior

* Formatting harus dapat diterapkan melalui toolbar dan shortcut.
* Selection dan cursor tidak boleh hilang tanpa alasan saat toolbar digunakan.
* Tabel mendukung tambah/hapus baris dan kolom serta navigasi keyboard.
* Link dapat dibuka dan diedit dengan kontrol yang jelas.
* Undo/redo mempertahankan urutan perubahan yang dapat diprediksi.
* Word count, character count, dan reading time ditampilkan secara ringkas.

Focus Mode

Focus mode menyembunyikan elemen non-esensial dan memperluas area menulis. Pengguna harus dapat keluar dengan mudah.

5.3 Markdown Mode

Sediakan tiga tampilan:

1. Editor Mode.
2. Live Preview.
3. Split View.

Editing Features

* CommonMark sebagai baseline dan GitHub Flavored Markdown (GFM) untuk ekstensi umum.
* Heading, emphasis, strikethrough, quote, horizontal rule.
* Inline code dan fenced code block.
* Ordered/unordered list dan task list.
* Table dan autolink.
* Syntax highlighting untuk fenced code block.
* Toolbar bantuan Markdown yang tidak menghalangi penulisan.
* Find/replace, undo/redo, word/character count.

Preview

* Preview harus konsisten dengan hasil export.
* Link ditampilkan dengan jelas.
* Kode, tabel, daftar, dan heading harus terbaca.
* Konten eksternal atau HTML tidak tepercaya harus ditangani secara aman.
* Split View dapat mengatur rasio panel sesuai lebar layar.

5.4 Plain Text Mode

* Konten tetap berupa teks polos tanpa rich formatting.
* Pengaturan word wrap, line numbers, tab size, indentation, font, dan font size.
* Find/replace.
* Undo/redo.
* Word/character count bila relevan.
* Encoding dan line ending ditampilkan atau dapat dipilih bila didukung.
* Unicode dan line breaks harus dipertahankan.
* Focus mode tersedia.

5.5 Dokumen, Format, dan Export

* Pengguna dapat membuat, membuka, mengganti nama, menduplikasi, memindahkan, dan menghapus dokumen.
* Export minimal mengikuti format yang ditetapkan PRD: Rich Text ke PDF/HTML/TXT/print; Markdown ke .md/HTML/PDF/print; Plain Text ke .txt.
* File hasil export harus memberi nama yang masuk akal dan tidak menimpa file tanpa konfirmasi.
* Konversi antar-mode merupakan kemampuan roadmap kecuali secara eksplisit dirilis; bila tersedia, tampilkan peringatan potensi kehilangan format.
* Penyisipan gambar pada dokumen merupakan roadmap sesuai prioritas produk.

5.6 Recovery and History

* Autosave dan crash recovery harus transparan.
* Pengguna dapat memulihkan draft yang belum sempat tersinkron.
* Version history ditampilkan dengan waktu dan informasi versi yang dapat dipahami.
* Restore versi lama tidak boleh diam-diam menghapus versi terbaru; buat checkpoint atau minta konfirmasi.

6. Code Editor UI/UX

6.1 Editor Workspace

Layout desktop:

* Project/file Explorer di sisi kiri.
* Tab bar di atas editor.
* Editor sebagai area utama.
* Optional panels: Problems, Terminal, Debugger, Output, Git, Search.
* Status bar di bawah.

Panel dapat di-resize, ditutup, dan dibuka kembali. Layout tidak boleh memaksa semua panel tampil sekaligus.

6.2 Editor Surface

Fitur visual dan interaksi:

* Syntax highlighting.
* Line numbers.
* Active line highlight.
* Bracket matching dan bracket colorization.
* Code folding.
* Indentation guides bila diaktifkan.
* Auto-indent dan auto-closing brackets/quotes.
* Word wrap.
* Minimap opsional.
* Multiple cursors/selections.
* Find/replace dan regex.
* Comment/uncomment.
* Format document/selection.
* Go to line.
* Breadcrumbs dan symbol outline bila language service tersedia.

6.3 Language Support

UI menyediakan language selection dan auto-detection untuk bahasa yang didukung PRD, termasuk HTML, CSS, JavaScript, TypeScript, Python, PHP, Java, Go, C#, Rust, C/C++, Assembly, JSON, XML, YAML, SQL, Bash/Shell, PowerShell, Markdown, TOML, Dockerfile, Ruby, Swift, dan Kotlin.

Auto-detection adalah bantuan, bukan jaminan. Pengguna tetap dapat memilih bahasa secara manual.

6.4 IntelliSense and Language Services

UI dapat menampilkan:

* Completion suggestions.
* Parameter hints.
* Hover documentation.
* Type information.
* Import suggestions.
* Go to definition/declaration.
* Find references.
* Rename symbol.
* Diagnostics and quick fixes.

Ketersediaan fitur bergantung pada language server/runtime yang benar-benar terpasang. Jangan menampilkan kontrol seolah berfungsi jika backend language service belum tersedia. Bila tidak tersedia, tampilkan penjelasan singkat dan status yang akurat.

6.5 Problems and Diagnostics

* Problems panel mengelompokkan Error, Warning, Info, dan Hint.
* Setiap item menampilkan sumber file, lokasi, dan pesan.
* Memilih item membuka file dan lokasi terkait.
* Filter dan sort tersedia.
* Quick fix hanya ditampilkan jika tindakan benar-benar didukung.
* Diagnostics harus dibedakan dari error saat menjalankan program.

6.6 Status Bar

Status bar dapat menampilkan:

* Line/column dan selection.
* Indentation/tab size.
* Encoding dan line ending.
* Language mode.
* Word wrap.
* File state: saved/modified.
* Git branch/status bila project Git aktif.
* Runtime/language service status bila relevan.

Status bar harus ringkas dan item yang dapat diubah dapat diklik untuk membuka pengaturan terkait.

6.7 Unsaved State and Recovery

* Perubahan lokal segera dipertahankan.
* Indikator modified terlihat pada tab dan/atau status bar.
* Menutup tab dengan perubahan yang belum aman harus memicu penyimpanan atau konfirmasi.
* Crash recovery mengembalikan perubahan lokal yang berhasil dipersist.
* Tidak boleh ada klaim tersimpan di cloud bila baru tersimpan secara lokal.

7. Projects & File Explorer

7.1 Explorer Layout

* Tree view dengan folder/file.
* Expand/collapse folder.
* Create file/folder.
* Rename, move, duplicate, delete.
* Drag-and-drop bila didukung perangkat.
* Context menu.
* File search dan filter.
* Favorites dan recent.
* Indikator Git status bila tersedia.

7.2 File Operations

* Operasi destruktif meminta konfirmasi.
* Pemindahan file harus memperbarui referensi UI secara konsisten.
* Penghapusan harus menjelaskan apakah file masuk trash/recycle atau dihapus permanen.
* Unsaved changes dilindungi.
* Konflik nama file ditangani dengan pilihan yang jelas; tidak menimpa diam-diam.

7.3 Multi-project

* Pengguna dapat membuka dan berpindah antarproject.
* Project aktif ditandai dengan jelas.
* Tab dan layout dapat dipulihkan sesuai kemampuan.
* Project yang tidak lagi tersedia harus menghasilkan empty/error state yang dapat dipahami, bukan layar kosong.

7.4 Search Across Files

* Search panel mendukung query, filter, dan hasil per file.
* Hasil menunjukkan cuplikan dan lokasi kecocokan.
* Memilih hasil membuka file pada posisi terkait.
* Replace across files harus menampilkan cakupan dan jumlah perubahan sebelum diterapkan.

7.5 External Cloud Storage — File Access and Workspace Flow

Antarmuka External Cloud Storage harus membuat perbedaan antara file lokal, Built-in Cloud Storage, dan file pada provider eksternal tetap jelas. File dari provider eksternal tidak boleh ditampilkan seolah-olah sudah tersimpan atau tersinkron ke lokasi lain.

Provider Connection Flow

* Pengguna dapat melihat provider yang tersedia untuk dihubungkan, provider yang sudah terhubung, dan status koneksinya.
* Alur Connect menjelaskan provider yang akan dihubungkan, tujuan akses, serta izin/scope yang diminta sebelum pengguna melanjutkan ke otorisasi provider.
* Proses autentikasi dan persetujuan dilakukan melalui mekanisme resmi provider; UI menampilkan hasil berhasil, dibatalkan, kedaluwarsa, ditolak, atau gagal.
* Pengguna dapat menghubungkan lebih dari satu provider dan membedakan setiap koneksi berdasarkan nama provider serta akun/identitas yang diberikan provider jika tersedia.
* Jangan meminta atau menampilkan password provider di dalam aplikasi. Token/credential tidak pernah ditampilkan sebagai teks biasa.
* Jika provider belum tersedia, belum diverifikasi, membutuhkan izin tambahan, atau tidak kompatibel dengan lingkungan saat ini, jelaskan status dan batasannya tanpa mengesankan koneksi berhasil.

Browse and Choose a Storage Location

* Entry point External Storage tersedia dari Files/Explorer dan pengaturan Storage & Sync.
* File browser menampilkan provider, akun/koneksi, folder aktif, breadcrumb/path, daftar file/folder, serta status loading, empty, error, dan offline.
* Pengguna dapat menelusuri folder dan memilih file atau folder sesuai kemampuan API dan permission yang diberikan provider.
* Dialog pemilihan lokasi penyimpanan menampilkan tujuan yang sedang dipilih secara eksplisit: Local Storage, Built-in Cloud (bila tersedia), atau provider eksternal beserta folder tujuan.
* Tampilkan nama provider dan lokasi/folder tujuan sebelum operasi simpan atau pindah dikonfirmasi.
* Jika provider/API tidak mendukung operasi tertentu, kontrol tersebut dinonaktifkan atau tidak ditawarkan dengan penjelasan yang jelas; jangan menampilkan aksi seolah-olah dapat dilakukan.

Open, Edit, and Save Back

* Saat membuka file eksternal, UI menampilkan sumber/provider dan lokasi file pada konteks file atau detail file.
* File yang dibuka dapat diedit sesuai format dan kemampuan aplikasi/provider. Perubahan lokal harus tetap tersimpan di cache/local storage sebelum proses save-back berjalan.
* Aksi Save/Save Back harus membedakan penyimpanan lokal dari penulisan kembali ke provider eksternal.
* Tampilkan status yang akurat, misalnya Local changes saved, Saving to provider, Saved to provider, Offline — changes pending, Provider unavailable, Permission required, atau Conflict detected. Label akhir dapat dipetakan ke status bersama pada Appendix B.
* Setelah save-back berhasil, perbarui status dan metadata sinkronisasi berdasarkan acknowledgement provider yang nyata. Jangan menganggap save berhasil hanya karena perubahan sudah tersimpan lokal.
* Jika save-back gagal, pertahankan perubahan lokal/unsynced, tampilkan penyebab yang diketahui dan langkah yang tersedia, serta sediakan retry ketika aman.
* Jika provider meminta autentikasi ulang atau izin tambahan, tampilkan alur reconnect/reauthorize yang jelas tanpa menghapus perubahan lokal.

Move Between Providers and Locations

* Aksi Move menampilkan sumber dan tujuan secara berdampingan atau dengan ringkasan yang mudah dibandingkan.
* Pengguna memilih provider/folder tujuan dan melihat nama file serta potensi konflik nama sebelum mengonfirmasi.
* Tampilkan apakah operasi merupakan move langsung yang didukung provider atau mekanisme transfer lain yang didukung runtime.
* Jika direct move lintas provider tidak didukung, jelaskan keterbatasannya dan hanya tawarkan alternatif yang benar-benar tersedia; jangan mengklaim bahwa file telah dipindahkan sebelum operasi selesai.
* Untuk konflik nama, tampilkan pilihan yang didukung seperti mengganti nama, mempertahankan kedua file, atau membatalkan. Tidak boleh menimpa diam-diam.
* Setelah operasi, tampilkan hasil pada sumber dan tujuan. Jika proses transfer gagal atau terhenti, pertahankan salinan lokal dan jelaskan status setiap salinan yang diketahui.

External Provider Conflict Handling

* Bedakan konflik antara perubahan lokal dan versi provider, perubahan dari perangkat lain, serta konflik saat memindahkan/menyimpan file.
* Conflict view menampilkan provider, lokasi, nama file, waktu/versi yang tersedia, dan perbedaan konten/metadata sejauh provider mendukung.
* Sediakan pilihan yang sesuai kemampuan format dan provider: gunakan versi lokal, gunakan versi provider, simpan kedua versi, atau manual merge jika memungkinkan.
* Sebelum menyelesaikan konflik, jelaskan dampak pilihan terhadap salinan lokal dan salinan provider.
* Tidak ada last-write-wins atau overwrite otomatis yang menghilangkan versi tanpa review pengguna.
* Jika provider tidak menyediakan informasi versi atau diff, nyatakan keterbatasan tersebut dan tawarkan pilihan aman yang memang dapat dilakukan.

Offline, Cache, and Connection Lifecycle

* Tampilkan apakah file tersedia dari cache lokal, apakah dapat diedit offline, dan apakah perubahan menunggu save/sync ke provider.
* Jangan menjanjikan offline access untuk file yang belum di-cache atau yang tidak mendukungnya.
* Saat koneksi provider terputus, kedaluwarsa, atau dicabut, tampilkan status koneksi dan dampaknya terhadap operasi eksternal; jangan menghapus cache atau perubahan lokal secara otomatis.
* Saat Disconnect, jelaskan bahwa akses provider akan dihentikan dan bedakan tindakan tersebut dari penghapusan file pada provider. Jangan menghapus file provider ketika pengguna hanya memutus koneksi.
* Jika data cache lokal akan terdampak oleh tindakan terpisah, jelaskan secara eksplisit dan minta konfirmasi sebelum tindakan tersebut.

Desktop, Tablet, and Mobile Behavior

* Desktop menggunakan file browser/panel yang dapat berdampingan dengan workspace tanpa menutupi konteks file aktif.
* Tablet dapat menggunakan panel adaptif atau layar pemilih lokasi khusus.
* Smartphone menggunakan layar penuh atau bottom sheet yang sesuai, breadcrumb yang ringkas, target sentuh memadai, dan navigasi folder yang mudah kembali.
* Status provider, sumber file, perubahan lokal, dan konflik tetap terlihat pada semua ukuran layar.

8. AI Workspace, Assistant, Editor & Agent

8.1 AI Interaction Principles

* AI adalah asisten, bukan pengendali workspace.
* Tidak ada perubahan dokumen/file secara diam-diam.
* AI harus menunjukkan konteks yang digunakan dan target perubahan.
* Pengguna dapat menerima, menolak, atau mengubah hasil.
* Perubahan besar harus ditampilkan sebagai diff/review.
* AI tidak boleh mengklaim tindakan berhasil sebelum sistem mengonfirmasi.

8.2 AI Workspace

AI Workspace menjadi tempat untuk percakapan dan pekerjaan berbasis AI, dengan:

* Conversation list/history.
* New conversation.
* Context selector.
* Provider/model indicator.
* Input prompt.
* Attachment/context references bila didukung.
* Activity/status panel.
* Clear controls untuk menghentikan atau membatalkan pekerjaan.

AI Workspace tidak menggantikan editor. Hasil dapat dibuka sebagai dokumen, disisipkan setelah review, atau diterapkan ke file melalui alur persetujuan.

8.3 AI Assistant

Assistant membantu menjawab pertanyaan, menjelaskan dokumen/kode, merangkum, dan memberi saran.

* Konteks yang digunakan harus terlihat.
* Pengguna dapat membatasi konteks.
* Aksi yang hanya menghasilkan jawaban tidak boleh mengubah file.
* Tampilkan status provider dan error dengan jelas.

8.4 AI Editor

AI Editor mendukung rewrite, explain, refactor, generate, fix, dan transform sesuai konteks.

Alur perubahan:

1. Pengguna memilih teks/file atau memberikan instruksi.
2. Sistem menunjukkan cakupan yang akan diproses.
3. AI menghasilkan usulan.
4. Pengguna melihat preview/diff.
5. Pengguna menerima atau menolak.
6. Perubahan diterapkan dan dapat di-undo.

Untuk perubahan lintas file, tampilkan daftar file dan ringkasan dampak sebelum penerapan.

8.5 AI Agent

Agent dapat menjalankan rangkaian tugas yang diizinkan, misalnya menganalisis project, membuat rencana, mengedit file, menjalankan test, atau membantu debugging.

* Tampilkan task plan dan progress.
* Tampilkan tool/action yang akan dijalankan.
* Minta konfirmasi untuk tindakan berisiko, destruktif, eksternal, atau memiliki konsekuensi yang tidak mudah dibatalkan.
* Berikan Stop/Cancel.
* Simpan checkpoint.
* Tampilkan hasil, file yang berubah, dan tindakan yang gagal.
* Jangan menyembunyikan command atau perubahan yang dijalankan.

8.6 Provider Separation UI

Built-in AI dan BYOK harus ditandai sebagai jalur terpisah:

* Built-in AI: dikelola Owner dan dapat tidak aktif.
* BYOK: dikonfigurasi pengguna menggunakan akun provider miliknya.
* Status global OFF harus dijelaskan tanpa menghapus konfigurasi pengguna.
* UI tidak boleh menawarkan fallback otomatis dari BYOK ke Built-in AI.
* API key tidak boleh ditampilkan kembali secara penuh setelah disimpan.
* Owner/Admin tidak memiliki tampilan untuk membaca API key pribadi.

8.7 AI States

Tampilkan state seperti Ready, Working, Waiting for approval, Completed, Cancelled, Provider unavailable, Rate limited, dan Failed. Pesan error harus memberi langkah aman berikutnya tanpa mendorong upgrade berbayar.

8.8 Provider, Model Selection, and Routing Transparency

Antarmuka pemilihan dan penggunaan model harus mencerminkan konfigurasi serta kebijakan yang telah ditetapkan dalam Product Vision, PRD, dan Technical Architecture:

* Tampilkan provider dan model yang benar-benar dipilih/digunakan, termasuk apakah jalurnya Built-in AI atau BYOK.
* Sediakan informasi kemampuan model yang relevan untuk kategori tugas, seperti reasoning, coding, tool/function calling, structured output, dan context window, sejauh metadata yang dapat diverifikasi tersedia.
* Jika informasi benchmark atau kualifikasi tersedia, tampilkan ringkasan berdasarkan kategori tugas dan tanggal/status pembaruannya. Jangan menyajikan satu skor sebagai model terbaik universal.
* Tampilkan status ketersediaan, batas penggunaan, dan informasi free-tier bila diketahui dan dapat diverifikasi. Informasi yang tidak diketahui harus ditandai tidak tersedia, bukan diasumsikan.
* Ketika routing otomatis digunakan, berikan penjelasan ringkas mengenai alasan pemilihan atau perpindahan model/provider, sejauh informasi tersebut tersedia.
* Hormati pilihan provider/model yang secara eksplisit ditetapkan pengguna. Hormati pilihan provider/model serta preferensi biaya dan routing yang ditetapkan pengguna, termasuk pilihan mengutamakan opsi gratis, opsi berbayar, atau pemilihan manual. Pilihan eksplisit maupun model/provider yang dipatok pengguna tidak boleh diubah secara diam-diam.
* Tampilkan penggunaan atau estimasi/biaya hanya jika data provider tersedia. Jangan mengarang angka atau menjanjikan bahwa layanan gratis selalu tersedia.
* Uji koneksi atau benchmark yang menggunakan API mengikuti izin, batas penggunaan, dan persetujuan biaya yang berlaku pada jalur Built-in AI atau BYOK. UI tidak boleh memicu pengujian berbayar secara otomatis.
* Jangan menggunakan dokumen pribadi atau API key pengguna sebagai bahan benchmark tanpa izin yang sesuai.
* Jika tidak ada model yang memenuhi kebutuhan atau provider tidak tersedia, jelaskan kondisi dan pertahankan pekerjaan pengguna; jangan melakukan fallback berbayar atau berpindah antara BYOK dan Built-in AI secara diam-diam.

Informasi ini ditampilkan pada AI Workspace dan pengaturan AI/provider sesuai konteks, tanpa membebani area kerja utama dengan detail teknis yang tidak diperlukan.

9. Terminal, Debugger & Problems Panel

9.1 Terminal

* Terminal tampil sebagai panel yang dapat di-resize dan dipindahkan.
* Mendukung banyak session bila runtime memungkinkan.
* Setiap session memiliki label, status, dan kontrol close/stop.
* Output dapat di-scroll, dipilih, dan disalin.
* Perintah yang berjalan lama dapat dihentikan.
* Shell yang tersedia harus disebutkan secara akurat berdasarkan runtime perangkat.
* PowerShell hanya ditampilkan bila runtime Windows terkait tersedia.

9.2 Secure Execution UX

* Tampilkan runtime/environment yang digunakan.
* Jelaskan batasan sandbox secara ringkas.
* Aksi yang mengakses jaringan, file di luar workspace, atau menjalankan proses berisiko memerlukan izin sesuai kebijakan.
* Jangan menampilkan klaim isolasi yang belum diterapkan.
* Jika runtime tidak tersedia, tampilkan status unavailable dan opsi yang memang didukung.

9.3 Debugger

Panel debugger dapat mencakup:

* Breakpoints.
* Continue/pause.
* Step over/into/out.
* Variables.
* Watch expressions.
* Call stack.
* Debug console.
* Conditional/exception breakpoints bila runtime mendukung.

Kontrol yang tidak didukung runtime harus dinonaktifkan atau disembunyikan, bukan dibuat seolah aktif.

9.4 Problems and Output

* Problems berisi diagnostics.
* Output berisi log dari build, task, atau tool terkait.
* Debug Console berisi interaksi debugger.
* Terminal berisi shell session.
* Keempat area ini harus memiliki identitas dan tujuan yang jelas agar tidak membingungkan pengguna.

10. Git & Extensions Interface

10.1 Git Interface

Git panel dapat menampilkan:

* Repository status.
* Changed files.
* Staged/unstaged changes.
* Diff viewer.
* Commit history.
* Branch selector.
* Remote status.
* Merge/conflict state.

Aksi utama:

* Stage/unstage.
* Commit.
* Fetch/pull/push.
* Create/switch branch.
* Merge/rebase bila didukung.
* Resolve conflicts.

Aksi berisiko seperti force push, reset, discard changes, atau menghapus branch harus meminta konfirmasi dan menjelaskan dampaknya.

10.2 Diff and Conflict Resolution

* Diff menampilkan perubahan dengan penanda yang mudah dibaca.
* Pengguna dapat melihat perbedaan sebelum commit/merge.
* Conflict editor menampilkan base/ours/theirs atau representasi setara.
* Tidak ada resolusi konflik otomatis yang menimpa perubahan tanpa review.

10.3 Extensions

Extension area menyediakan:

* Browse/search.
* Detail extension.
* Install/uninstall.
* Enable/disable.
* Update.
* Configure.
* Compatibility information.
* Permissions/security information.

Marketplace dan extension runtime harus menerapkan validasi, permission model, dan isolasi sesuai arsitektur keamanan. UI harus memperlihatkan publisher, versi, izin yang diminta, serta status kompatibilitas bila tersedia.

10.4 No Monetization UI

Tidak boleh ada label Premium, Upgrade, paywall, subscription, credit purchase, atau promosi fitur berbayar. Keterbatasan teknis harus disampaikan sebagai keterbatasan runtime/provider, bukan sebagai ajakan membeli paket.

11. User Settings & Preferences

11.1 Settings Structure

Kelompok pengaturan:

* Appearance.
* Editor.
* Notepad.
* Code Editor.
* Keyboard shortcuts.
* AI & Providers.
* Storage & Sync.
* Account & Security.
* Privacy.
* Notifications.
* Data export/import.
* About and Help.
* Informasi Community Support/Donation yang bersifat sukarela dan transparan, sesuai informasi resmi yang tersedia.

11.2 Appearance

* Theme: Dark, Light, System.
* Density: Comfortable, Compact.
* UI language: Indonesian, English.
* Sidebar and panel preferences.
* Motion preference mengikuti sistem dan dapat dihormati oleh aplikasi.

11.3 Editor Preferences

* Font family, size, line height, ligatures.
* Tab size dan indentation.
* Word wrap.
* Line numbers.
* Minimap.
* Bracket colorization.
* Autosave behavior bila dapat dikonfigurasi.
* Format on save.
* Cursor and selection behavior.
* Per-project settings bila didukung.

11.4 AI and Provider Settings

* Daftar provider yang terhubung.
* Tambah/edit/hapus konfigurasi provider.
* Default provider/model.
* Routing dan fallback preferences sesuai pilihan dan izin pengguna.
* Pemilihan model default, prioritas provider/model, dan pengaturan pemilihan model sesuai kemampuan tugas.
* Informasi kemampuan, benchmark/kualifikasi, ketersediaan, batas penggunaan, dan status free-tier sejauh data terverifikasi tersedia.
* Test connection dengan feedback hasil yang akurat.
* Usage/status information dan informasi biaya sesuai data yang benar-benar dilaporkan provider.
* API key input harus masked dan tidak pernah ditampilkan penuh kembali.
* Hapus/disconnect provider harus meminta konfirmasi dan menjelaskan dampaknya.

Jangan mencampur konfigurasi Built-in AI Owner dengan konfigurasi BYOK pengguna.

11.5 Storage and Sync Settings

* Local storage overview.
* Built-in cloud status bila tersedia.
* External cloud provider connections.
* Sync preferences/status.
* Conflict resolution entry point.
* Export/backup.
* Disconnect provider.
* Penjelasan tentang file yang masih lokal atau belum tersinkron.

External Provider Management Details

* Tampilkan daftar koneksi provider, identitas akun yang tersedia dari provider, status koneksi, dan izin/status otorisasi tanpa membuka credential rahasia.
* Sediakan Connect, reconnect/reauthorize, dan Disconnect untuk setiap koneksi.
* Tampilkan lokasi/provider yang sedang digunakan oleh file atau proyek bila informasi tersebut tersedia.
* Berikan entry point untuk Browse files dan memilih default/tujuan penyimpanan hanya jika kemampuan integrasi mendukungnya.
* Sebelum Disconnect, jelaskan bahwa tindakan ini mencabut akses aplikasi ke provider dan bukan menghapus file pada provider.
* Tampilkan file yang memiliki perubahan lokal tertunda atau belum berhasil disimpan kembali sebelum pengguna memutus koneksi.
* Informasi kuota, API limits, dan status provider hanya ditampilkan jika tersedia dari provider atau sumber terverifikasi; tandai informasi yang tidak diketahui.

11.6 Account, Privacy, and Security

* Profile and account details.
* Session/device management bila tersedia.
* Authentication methods.
* Security settings.
* Data export and account deletion.
* Privacy information and permissions.

Pengaturan tidak boleh mengungkap data privat pengguna lain.

12. Admin Dashboard UI/UX

12.1 Separation and Access

Admin Dashboard merupakan Control Center terpisah dari User Workspace dan User Settings. Hanya Owner/admin dengan izin yang sesuai yang dapat mengaksesnya.

* Admin navigation tidak ditampilkan kepada pengguna tanpa izin.
* Setiap tindakan sensitif memiliki konfirmasi.
* Perubahan konfigurasi dicatat dalam audit log.
* Tidak ada akses bebas untuk membaca isi dokumen privat pengguna.
* Tidak ada akses untuk melihat atau mengambil API key BYOK.

12.2 Dashboard Overview

Ringkasan:

* System health.
* User/account status.
* Service availability.
* Built-in AI status.
* BYOK global status.
* Provider health.
* Storage/infrastructure health.
* Security events.
* Errors and background jobs.
* Backup/recovery status.
* Community donation summary.

Gunakan status yang berasal dari data aktual. Jangan menampilkan angka simulasi sebagai data produksi.

12.3 AI Management

Built-in AI:

* Master ON/OFF.
* Assistant, Editor, Agent switches.
* Provider/model configuration.
* Routing and limits.
* Quota/budget/rate limits.
* Emergency Kill Switch.
* Health and error status.

BYOK:

* Global ON/OFF terpisah dari Built-in AI.
* Provider availability/health bila dapat diukur tanpa mengakses secret pengguna.
* Saat BYOK OFF, konfigurasi pengguna dipertahankan dan request baru diblokir.
* Tidak ada fallback otomatis ke Built-in AI.

12.4 Feature Management

Feature flags untuk mengaktifkan/menonaktifkan fitur global, maintenance, beta, atau rollout bertahap. Menonaktifkan fitur tidak boleh menghapus data pengguna.

12.5 Storage and Infrastructure

Tampilkan status service, kapasitas, quota, error, queue, dan penggunaan resource sesuai telemetry yang sah. Hindari menampilkan secret, token, atau isi file pengguna.

12.6 User and Security Management

* User status and roles.
* Account recovery workflows.
* Session/security events.
* Abuse prevention.
* Support metadata yang diperlukan.

Akses terhadap konten pengguna harus mengikuti prinsip least privilege dan kebijakan privasi. Admin Dashboard tidak boleh menjadi alat untuk membaca konten pengguna secara rutin.

12.7 Integrations, Maintenance, Analytics

* Integrations: status koneksi provider dan konfigurasi non-secret.
* Maintenance: maintenance mode, announcements, service status.
* Analytics: agregat yang menjaga privasi.
* Audit log: actor, action, target, timestamp, outcome.
* Donation management dan informasi transparansi komunitas: target, dana diterima, penggunaan, dan riwayat yang relevan.
* Informasi dukungan komunitas pada area yang sesuai harus menjelaskan bahwa donasi bersifat sukarela.
* Donasi tidak boleh ditampilkan sebagai pembayaran fitur, subscription, syarat penggunaan, atau dasar pemberian fitur eksklusif, keuntungan, maupun hak istimewa.
* Informasi target dan penggunaan dana harus konsisten dengan data transparansi yang disetujui untuk dipublikasikan; jangan menampilkan angka simulasi sebagai dana aktual.

12.8 Admin MVP and Future

MVP memprioritaskan akses Owner yang aman, overview dasar, switch Built-in AI dan BYOK, feature management dasar, monitoring infrastruktur, user management dasar, audit log, dan maintenance mode.

Multi-admin, advanced RBAC, A/B testing, plugin approval, compliance tooling, disaster recovery dashboard, dan automation dapat dikembangkan bertahap.

13. Mobile & Tablet Experience

13.1 Core Principle

Mobile bukan desktop yang diperkecil. Susunan navigasi, panel, kontrol, dan alur kerja harus dirancang ulang untuk layar sentuh dan keterbatasan ruang.

13.2 Mobile Navigation

* Gunakan navigasi ringkas yang mudah dijangkau.
* Sediakan akses cepat ke Home, Notepad, Code Editor, Projects/Files, dan AI sesuai ruang.
* Navigasi sekunder dapat ditempatkan dalam menu atau sheet.
* Hindari sidebar desktop permanen pada layar sempit.

13.3 Mobile Notepad

* Toolbar menggunakan bar ringkas dan overflow menu.
* Kontrol formatting memiliki target sentuh memadai.
* Split view dapat berubah menjadi tab Editor/Preview.
* Keyboard tidak boleh menutupi kontrol penting.
* Focus mode membantu memaksimalkan area tulis.
* Save/sync status tetap mudah ditemukan.

13.4 Mobile Code Editor

* Editor tetap mendukung editing inti, syntax highlighting, find/replace, navigation, dan file switching.
* Panel Explorer, Problems, Terminal, Debugger, dan Git dibuka sebagai drawer, sheet, atau layar khusus.
* Tab bar harus dapat digulir atau menggunakan document switcher.
* Tampilkan cursor/selection dengan jelas.
* Jangan memaksakan panel multipanel desktop pada layar kecil.

Keyboard Accessory Bar

Sediakan akses cepat, sesuai kemampuan platform, untuk:

* Tab.
* Undo/redo.
* Find.
* Braces {}.
* Parentheses ().
* Quotes.
* Brackets [].
* Arrow/navigation keys.

Bar harus dapat digulir horizontal dan tidak mengganggu keyboard sistem.

13.5 Tablet

Tablet dapat menggunakan layout adaptif dua panel ketika ruang memadai. Pada orientasi portrait, panel sekunder dapat berubah menjadi drawer. Perubahan orientasi tidak boleh menghilangkan state editor.

13.6 PWA and Platform Behavior

* Mendukung instalasi PWA pada browser yang kompatibel.
* Offline shell dan local editing harus tetap tersedia sesuai kemampuan platform.
* Jelaskan batasan browser/device secara jujur.
* Jangan menjanjikan akses filesystem, terminal, debugger, atau background sync yang tidak didukung perangkat.

14. Responsive Behavior & Layout Rules

14.1 Breakpoint Strategy

Gunakan breakpoint berbasis kebutuhan layout, bukan hanya nama perangkat. Nilai breakpoint awal dapat disesuaikan saat implementasi berdasarkan pengujian nyata.

* Small/mobile: satu area utama; panel menjadi sheet/drawer.
* Medium/tablet: dua area bila cukup; panel dapat ditoggle.
* Large/desktop: sidebar, editor, dan panel sekunder dapat tampil bersamaan.

14.2 Layout Rules

* Editor mendapat prioritas ruang.
* Sidebar dapat collapse.
* Panel dapat resize pada desktop.
* Dialog besar berubah menjadi full-screen/sheet pada mobile.
* Tabel dan toolbar harus memiliki strategi overflow.
* Tidak boleh ada horizontal page overflow yang tidak disengaja.
* Kontrol penting tidak boleh berada di luar jangkauan atau tertutup keyboard.

14.3 State Preservation

Ketika viewport berubah:

* Jangan kehilangan dokumen aktif.
* Pertahankan cursor/selection sejauh mungkin.
* Pertahankan perubahan belum tersimpan.
* Panel boleh berubah bentuk, tetapi kontennya tidak boleh hilang.
* Scroll position dipertahankan jika masuk akal.

15. Interaction Design & Microinteractions

15.1 Interaction Principles

* Setiap tindakan harus memiliki feedback.
* Respons UI harus cepat dan konsisten.
* Aksi yang berisiko harus dapat dipahami sebelum dijalankan.
* Undo tersedia untuk perubahan yang secara teknis dapat dibatalkan.
* Hindari modal berlapis dan konfirmasi yang tidak perlu.

15.2 Saving and Synchronization Feedback

Gunakan status yang konsisten di seluruh aplikasi:

* Saved Locally.
* Saving.
* Pending Sync.
* Syncing.
* Synced.
* Sync Error.
* Conflict Detected.

Offline ditampilkan sebagai indikator kondisi konektivitas yang terpisah dari status penyimpanan dan sinkronisasi.

Perilaku UI:

* Saved Locally tidak boleh disamakan dengan Synced.
* Pending Sync menunjukkan perubahan sudah tersimpan secara lokal tetapi belum disinkronkan.
* Syncing menunjukkan proses sinkronisasi sedang berlangsung.
* Sync Error harus memberikan informasi kegagalan dan langkah penanganan yang relevan.
* Conflict Detected harus memberikan akses ke proses peninjauan dan resolusi konflik.
* Ketika offline, pekerjaan lokal tetap dapat dilanjutkan dan perubahan tidak boleh hilang.
* UI tidak boleh menampilkan status berhasil apabila operasi belum benar-benar berhasil.

15.3 Destructive Actions

Untuk delete, discard, reset, overwrite, force push, atau tindakan destruktif lain:

* Jelaskan objek yang terdampak.
* Jelaskan apakah tindakan dapat dipulihkan.
* Minta konfirmasi yang proporsional.
* Sediakan cancel yang jelas.
* Jangan menggunakan tombol destructive sebagai pilihan default.

15.4 Notifications and Toasts

* Toast untuk feedback singkat.
* Persistent banner untuk kondisi yang memerlukan perhatian.
* Notification center untuk aktivitas yang perlu dilihat kembali.
* Hindari notifikasi berulang untuk kondisi yang sama.
* Pesan error harus menyebut masalah, dampak, dan langkah berikutnya.

15.5 Keyboard and Pointer

* Shortcut harus konsisten lintas fitur.
* Semua fungsi penting dapat dijangkau keyboard bila memungkinkan.
* Focus order logis.
* Hover bukan satu-satunya cara untuk menemukan kontrol.
* Context menu memiliki alternatif keyboard/touch.

15.6 AI Approval Interactions

* Perubahan AI ditampilkan sebagai proposal.
* Diff/review sebelum apply.
* Accept/reject per bagian bila memungkinkan.
* Apply all hanya setelah cakupan jelas.
* Pengguna dapat membatalkan atau undo setelah penerapan bila memungkinkan.

16. Accessibility & Usability

16.1 Standards Target

Target desain dan implementasi adalah WCAG 2.2 AA sejauh relevan dan dapat diterapkan pada aplikasi.

16.2 Visual Accessibility

* Kontras teks dan kontrol memadai.
* Status tidak disampaikan hanya melalui warna.
* Focus indicator terlihat.
* Teks dapat diperbesar tanpa merusak fungsi inti.
* Informasi tidak bergantung pada perbedaan warna yang halus.

16.3 Keyboard Accessibility

* Navigasi keyboard untuk menu, dialog, tab, editor controls, dan panel.
* Focus trap hanya pada dialog/modal yang memang memerlukan.
* Escape menutup overlay yang sesuai tanpa membuang perubahan.
* Shortcut dapat ditemukan dan didokumentasikan.
* Hindari keyboard trap.

16.4 Screen Reader and Semantics

* Gunakan semantic roles dan accessible names.
* Tombol ikon memiliki label aksesibel.
* Status save/sync dan error diumumkan secara tepat tanpa terlalu sering.
* Heading dan landmark memiliki struktur konsisten.
* Dialog mengumumkan judul dan tujuan.

16.5 Touch and Motor Accessibility

* Target sentuh ideal minimal 44 × 44 px pada kontrol utama.
* Jarak antaraksi mengurangi salah tekan.
* Drag-and-drop harus memiliki alternatif.
* Gesture tidak boleh menjadi satu-satunya cara melakukan aksi penting.

16.6 Usability

* Label menggunakan istilah yang jelas.
* Istilah teknis diberi penjelasan bila dibutuhkan.
* Empty state mengarahkan pengguna ke tindakan berikutnya.
* Error recovery tidak menyalahkan pengguna.
* Pengguna dapat memahami perbedaan penyimpanan lokal, cloud internal, dan external cloud.

17. Empty States, Loading, Errors & Notifications

17.1 Empty States

Setiap area utama harus memiliki empty state:

* Belum ada dokumen.
* Belum ada project.
* Explorer kosong.
* Belum ada favorite/recent.
* Belum ada conversation AI.
* Belum ada Git repository.
* Belum ada extension.
* Belum ada provider BYOK.
* Belum ada hasil pencarian.

Empty state menjelaskan kondisi dan memberi satu atau lebih tindakan relevan tanpa promosi berbayar.

17.2 Loading States

* Gunakan skeleton untuk struktur konten yang sedang dimuat.
* Gunakan spinner/progress untuk operasi singkat atau proses berjalan.
* Proses panjang harus menampilkan progress atau status yang dapat dipahami.
* Jangan mengganti seluruh layar bila hanya satu panel yang memuat.

17.3 Error States

Kelompok error:

* Network unavailable.
* Authentication/session expired.
* Local storage unavailable/full.
* Cloud sync failure.
* Conflict.
* Provider/API failure.
* Runtime/language service unavailable.
* Permission denied.
* File operation failure.

Setiap error harus:

1. Menjelaskan apa yang gagal.
2. Menjelaskan dampak terhadap pekerjaan/data.
3. Menyediakan langkah pemulihan yang aman.
4. Mempertahankan data lokal/unsynced sejauh mungkin.
5. Tidak menyarankan pembayaran atau upgrade otomatis.

17.4 Conflict States

* Tampilkan bahwa terdapat versi/perubahan yang bertentangan.
* Jelaskan sumber dan waktu perubahan bila tersedia.
* Sediakan compare/review.
* Beri pilihan resolusi yang eksplisit.
* Jangan memilih dan menimpa salah satu versi secara diam-diam.

17.5 Offline States

* Tampilkan status Offline dengan jelas.
* Editing lokal tetap tersedia untuk dokumen yang dapat diakses.
* Operasi yang memerlukan jaringan diberi penjelasan.
* Queue/sync pending dapat dilihat.
* Saat koneksi pulih, sinkronisasi berjalan sesuai kebijakan dan konflik tetap ditangani secara eksplisit.

18. UI/UX Acceptance Criteria & Design Handoff

18.1 Acceptance Criteria — Visual System

* Dark, Light, dan System tersedia dan konsisten.
* Design tokens digunakan secara terpusat.
* Typography, spacing, radius, border, dan iconography konsisten.
* Focus, hover, active, disabled, loading, dan error states dirancang.
* Tidak ada penggunaan warna status yang menyesatkan.

18.2 Acceptance Criteria — Workspace

* User Workspace, User Settings, dan Admin Dashboard terpisah.
* Navigasi utama konsisten dan responsif.
* Tab dan perubahan belum tersimpan dilindungi.
* Command palette dapat diakses dengan shortcut yang ditentukan.
* Layout dapat disesuaikan tanpa kehilangan state penting.

18.3 Acceptance Criteria — Notepad

* Ketiga mode tersedia sesuai rilis yang ditetapkan.
* Toolbar dan editing behavior konsisten.
* Autosave/local persistence dan recovery memiliki feedback yang benar.
* Export sesuai format yang didukung.
* Offline state dan sync state tidak menyesatkan.
* Konflik tidak menyebabkan silent overwrite.

18.4 Acceptance Criteria — Code Editor

* Editor memiliki syntax highlighting, navigasi, search, dan pengaturan inti.
* Language services hanya menampilkan kemampuan yang benar-benar tersedia.
* Problems, Terminal, Debugger, Git, dan Explorer memiliki pemisahan fungsi yang jelas ketika masing-masing capability telah masuk ke stage yang disetujui.
* Terminal/runtime sandbox, Debugger, Git integration, Extensions, dan advanced LSP bukan acceptance baseline MVP; desain UI-nya tidak boleh ditampilkan sebagai fitur tersedia sebelum implementasi dan dukungan environment diverifikasi.
* Runtime dan batasan eksekusi ditampilkan secara akurat.
* Operasi berisiko memerlukan konfirmasi.
* Perubahan lokal tidak hilang akibat navigasi atau panel switching.

18.5 Acceptance Criteria — AI

* Assistant, Editor, dan Agent memiliki pola interaksi yang konsisten.
* Built-in AI dan BYOK jelas terpisah.
* Pengguna melihat provider/model/status yang relevan.
* Tidak ada perubahan AI tanpa persetujuan.
* Diff/review tersedia untuk perubahan file.
* Cancel/stop dan error handling tersedia.
* Tidak ada paywall, credit purchase, atau fallback berbayar otomatis.

18.6 Acceptance Criteria — Admin

* Akses dibatasi sesuai role.
* Built-in AI dan BYOK memiliki global controls terpisah.
* API key BYOK pengguna tidak dapat dilihat Owner/Admin.
* Audit log tersedia untuk tindakan administratif.
* Feature toggle tidak menghapus data.
* Status dashboard berasal dari telemetry aktual.

18.7 Acceptance Criteria — Mobile and Accessibility

* Mobile memiliki layout khusus.
* Target sentuh memadai.
* Keyboard accessory bar tersedia untuk pengalaman code editing mobile sesuai dukungan platform.
* Tidak ada overflow horizontal yang tidak disengaja.
* Keyboard navigation dan focus indicator berfungsi.
* Kontras dan semantic labeling memenuhi target aksesibilitas.

18.8 Acceptance Criteria — External Cloud Storage UX

1. Pengguna dapat membedakan Local Storage, Built-in Cloud Storage, dan setiap provider eksternal yang terhubung.
2. Alur koneksi menjelaskan provider dan izin yang diminta serta menampilkan hasil otorisasi yang akurat.
3. File browser menampilkan provider/koneksi dan lokasi aktif, serta state loading, empty, error, dan offline.
4. Pengguna dapat memilih file/folder dan tujuan penyimpanan hanya sesuai kemampuan API dan izin provider.
5. File eksternal menampilkan sumber/lokasi; save lokal tidak boleh disamakan dengan save-back ke provider.
6. Kegagalan save-back, provider unavailable, permission expired, dan offline state tidak menghilangkan perubahan lokal.
7. Operasi move menampilkan sumber dan tujuan serta tidak mengklaim keberhasilan sebelum provider/runtime mengonfirmasi hasil.
8. Konflik eksternal menampilkan konteks versi/sumber yang tersedia dan pilihan penyelesaian yang aman; tidak ada silent overwrite.
9. Disconnect menjelaskan dampaknya dan tidak menghapus file pada provider.
10. Alur utama tersedia dalam pola interaksi desktop, tablet, dan smartphone yang sesuai; status sumber file dan perubahan tertunda tetap terlihat.
11. UI tidak menjanjikan fitur, offline availability, kuota, atau kemampuan provider yang belum diverifikasi.
12. Seluruh status dan aksi mencerminkan kemampuan aktual adapter/provider dan dapat ditelusuri ke hasil operasi nyata.

18.9 Design Handoff Package

Handoff desain harus mencakup:

* Design tokens dan semantic color map.
* Typography and spacing scale.
* Komponen dan variants.
* Component states.
* Desktop, tablet, dan mobile layouts.
* Empty/loading/error/offline/conflict states.
* Interaction flows.
* Keyboard shortcut reference.
* Accessibility notes.
* Asset/icon inventory.
* Responsive behavior notes.
* Acceptance checklist.

18.10 Recommended Design Sequence

1. Design foundations and tokens.
2. Application shell and navigation.
3. Notepad desktop/mobile.
4. Code Editor desktop/mobile.
5. Projects and Explorer.
6. AI Workspace and approval flows.
7. Terminal, Debugger, Problems, Git, Extensions.
8. User Settings.
9. Admin Dashboard.
10. Responsive, accessibility, and state coverage.
11. Usability review and handoff.

18.11 Final Non-Negotiable UX Principles

1. Notepad dan Code Editor harus tetap berguna tanpa AI.
2. AI tidak boleh mengambil alih atau mengubah pekerjaan secara diam-diam.
3. Local work dan unsynced changes harus dilindungi.
4. Status Saved Locally tidak boleh disamakan dengan Synced.
5. Built-in AI dan BYOK harus tetap terpisah.
6. API key BYOK adalah rahasia pengguna dan tidak boleh dapat dibaca Owner/Admin.
7. Tidak ada paywall, subscription, iklan, atau monetization UI.
8. Tidak ada auto-charge, auto-upgrade, atau paid fallback.
9. Desktop dan mobile harus sama-sama menjadi pengalaman kelas satu.
10. UI harus jujur tentang kemampuan runtime, provider, dan batasan platform.
11. Aksi destruktif dan perubahan berisiko harus transparan serta memerlukan persetujuan.
12. Tidak boleh ada silent overwrite atau kehilangan data yang dapat dicegah.
13. Informasi provider, model, benchmark, ketersediaan, kuota, dan biaya harus akurat serta tidak boleh direkayasa.
14. Dukungan komunitas/donasi bersifat sukarela dan tidak memberikan fitur eksklusif atau hak istimewa.

⸻

Appendix A — Primary Navigation Map

* Home
* Notepad
    * Rich Text
    * Markdown
    * Plain Text
* Code Editor
* Projects
    * Explorer
    * Search
    * Git
* Favorites
* Recent
* AI Workspace
    * Assistant
    * Editor
    * Agent
    * Activity
* Settings
* Admin Dashboard (authorized roles only)

Appendix B — Shared Status Vocabulary

Status	Meaning
Saved Locally	Perubahan sudah tersimpan pada penyimpanan lokal.
Saving	Proses penyimpanan lokal sedang berlangsung.
Pending Sync	Perubahan sudah tersimpan secara lokal dan menunggu sinkronisasi.
Syncing	Data sedang dikirim atau diterima oleh tujuan penyimpanan.
Synced	Data telah berhasil disinkronkan dan memperoleh acknowledgement.
Sync Error	Sinkronisasi gagal; data lokal harus tetap dipertahankan.
Conflict Detected	Terdapat perubahan yang perlu ditinjau sebelum resolusi.

Offline merupakan indikator konektivitas yang terpisah. Kondisi offline tidak berarti data lokal gagal tersimpan.

Appendix C — Scope and Implementation Notes

* Dokumen ini menetapkan target pengalaman dan perilaku UI, bukan menjamin bahwa seluruh integrasi runtime/provider sudah tersedia.
* Fitur yang bergantung pada browser, OS, language server, debugger, terminal runtime, Git backend, atau external cloud provider harus menampilkan status sesuai kemampuan aktual.
* Detail interaksi tertentu dapat disempurnakan selama usability testing tanpa mengubah prinsip non-negotiable.
* Semua desain akhir harus diuji pada desktop, tablet, dan smartphone serta dengan keyboard dan screen reader.
* Tidak ada layanan berbayar atau infrastruktur berbiaya yang boleh diaktifkan tanpa persetujuan eksplisit Owner.

⸻

19. UI/UX WAJIB MVP

Sediakan Security & Encryption Center untuk status E2EE, perangkat/sesi, enrollment/revocation, recovery readiness, metadata disclosure, dan backup status. Jangan tampilkan label E2EE protected untuk alur yang belum terverifikasi.

AI Data Access & Consent harus menampilkan resource/scope, provider/model, tujuan, dan peringatan bahwa plaintext keluar dari boundary E2EE storage untuk diproses provider. Minta otorisasi eksplisit; izinkan mempersempit scope dan membatalkan. Tidak ada background transfer tanpa izin.

Sync & Conflict Center menampilkan connectivity terpisah dari storage/sync state, pending queue, last successful sync, retry, error, versi/sumber konflik, dan opsi aman seperti keep both/compare/merge. Jangan hapus versi tanpa persetujuan dan jangan tampilkan Synced tanpa acknowledgement.

Collaboration Management mendukung invite/share, Viewer/Editor, daftar anggota/status invitation, perubahan role, revoke access, dan penjelasan key rotation serta keterbatasan salinan yang sudah diunduh. Advanced cursors/presence/simultaneous co-editing bukan acceptance MVP.

External Storage UI wajib menampilkan Google Drive, OneDrive, Dropbox, Nextcloud; membedakan Encrypted Workspace Storage dari General External File Access; menjelaskan OAuth scopes, akun/provider, lokasi, metadata, batas API/format, status, expiry, konflik, disconnect, dan fakta bahwa file umum mungkin plaintext di provider. UI tidak boleh menyatakan operasi berhasil sebelum provider mengonfirmasi. Uji semua alur pada desktop/tablet/mobile.

## 20. Detailed Mandatory MVP Interaction Flows

### 20.1 Security & Encryption Center
- Display encryption state separately for local content, built-in cloud sync, shared resources, and external storage modes. Use "Not verified" or "Unavailable" where applicable; never infer protection from a global toggle.
- Device list shows device label, enrollment date, last activity if available, key status, and current-device marker. Do not expose private key material.
- Enrollment flow explains that the new device must prove possession of an authorized identity/recovery capability before receiving wrapped keys. Show pending, verified, failed, and revoked states.
- Recovery flow explains prerequisites, consequences of missing recovery material, and whether recovery is possible before the user proceeds. No Owner/Admin backdoor.
- Device revocation requires confirmation, identifies affected sessions/devices, explains that already downloaded/decrypted copies cannot be remotely erased, and reports whether key rotation completed or remains pending.
- Metadata disclosure view lists metadata categories, purpose, recipient/system boundary, retention, and access policy in plain language.

### 20.2 AI Data Access & Consent
- Before every plaintext transfer, show selected resource(s), included context, provider, model, purpose, and whether the request uses Built-in AI or BYOK.
- Default scope is the minimum selected content; do not silently include adjacent documents, files, history, or workspace context.
- Provide review, narrow-scope, cancel, and explicit authorize actions. No preselected authorization for a broader scope.
- Show request states: awaiting consent, authorized, transmitting, processing, completed, failed, cancelled. Failed/cancelled requests must not leave plaintext in logs, analytics, or retry queues.
- Any retry, provider fallback, or expanded context requires a new consent decision when recipient, purpose, or scope changes. No paid fallback without explicit cost authorization.

### 20.3 Sync & Conflict Center
- Display network connectivity separately from local-save state, pending queue, remote acknowledgement, and provider availability.
- Each pending operation shows resource, queued time, attempt/status, and a safe retry action without exposing plaintext.
- Conflict review identifies local/remote versions, timestamps and device/source when available, and offers compare, keep both, or an explicitly reviewed merge where supported.
- Preserve both versions until the user confirms resolution. No implicit last-write-wins, no silent overwrite, and no "Synced" before actual acknowledgement.
- If storage is full, credentials expire, or a provider is unavailable, explain the effect and preserve local changes.

### 20.4 Collaboration Management
- Invite flow binds the invitation to a recipient identity and displays resource, role, expiry/status, and the content that will be shared.
- MVP role choices are Owner, Editor, and Viewer only. Viewer controls must be read-only; Editor changes are scoped to the shared resource.
- Member list exposes pending/accepted/revoked status and allows role change, remove, leave, and revoke with confirmation.
- Revocation explains future-access prevention, key rotation status, and the limitation that previously downloaded/decrypted copies cannot be remotely erased.
- Show key-envelope/rekey progress as pending, completed, or failed; never claim revocation complete while required rotation is incomplete.

### 20.5 External Cloud Storage
- Connection setup identifies provider, account, exact OAuth scopes requested, why each scope is needed, and whether access is read-only or read/write.
- Clearly separate Encrypted Workspace Storage from General External File Access at connection, file selection, upload, download, and status surfaces.
- For Encrypted Workspace Storage, explain client-side encryption and provider-visible metadata. For General External File Access, warn that ordinary files may be plaintext at the provider unless the user explicitly selects an encryption workflow.
- Display provider capability/limitations before offering unsupported move, preview, offline, or save-back operations.
- Show connection expiry, rate-limit, permission-denied, conflict, upload/download, and disconnect states. Disconnect revokes product access where supported and does not delete files at the provider.
- A completed state requires provider acknowledgement; local save alone is not provider save-back.

### 20.6 Responsive and Accessibility Acceptance
- Every security, consent, conflict, invite, and provider flow must be operable on desktop, tablet, and smartphone.
- Dialogs become usable full-screen sheets on narrow screens; keyboard and screen reader focus remain controlled and visible.
- Destructive actions and key revocation require clear consequence text and an explicit non-default confirmation.
- Status must use text and accessible semantics, not color alone.
