# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## PRD Final v1.2

**Status:** Revisi terarah berdasarkan persetujuan Owner; seluruh 18 bagian awal tetap dipertahankan  
**Tanggal persetujuan dasar:** 18 Desember 2026  
**Dokumen acuan:** Product Vision & Strategy — Draft Final 1.3 Approved  
**Nama produk:** Working Name — TBD  
**Status nama:** Belum ditetapkan  
**Riwayat versi:** v1.0 dipertahankan sebagai baseline; v1.1 menambahkan benchmark/kualifikasi model AI, prioritas API/model gratis untuk konteks pengembangan, dan efisiensi pengembangan berbantuan AI; v1.2 memperjelas bahwa preferensi biaya Product AI ditentukan masing-masing pengguna.

---

# 1. Tujuan dan Status Dokumen

Dokumen ini menggabungkan kebutuhan produk yang telah dibahas dan disetujui menjadi satu Product Requirements Document (PRD). PRD menjadi acuan kebutuhan produk untuk tahap Technical Architecture, UI/UX Specification, Development Master Prompt, implementasi, QA, dan release planning.

PRD menjelaskan apa yang harus dapat dilakukan produk, perilaku yang diharapkan, batasan, prioritas, serta kriteria penerimaan. PRD tidak mengunci framework, database, hosting, editor engine, provider AI, atau teknologi implementasi lainnya. Keputusan tersebut ditetapkan pada tahap Technical Architecture setelah evaluasi teknis.

Seluruh keputusan yang telah disetujui dalam 18 bagian menjadi dasar dokumen ini. Konsolidasi tidak dimaksudkan untuk mengubah keputusan tersebut.

# 2. Product Vision & Positioning

## 2.1 Product Positioning

**A Unified Workspace for Writing, Coding, and AI-Powered Work.**

Produk merupakan workspace profesional berbasis web yang menyatukan aktivitas menulis, mengelola dokumen, mengedit kode, mengembangkan proyek, dan memanfaatkan AI dalam satu lingkungan kerja.

## 2.2 Product Philosophy

**AI-First Workspace, Professional Editor.**

AI menjadi kemampuan terintegrasi untuk membantu pekerjaan, tetapi tidak mengambil alih kendali pengguna. Fungsi inti Notepad dan Code Editor harus tetap dapat digunakan ketika AI tidak tersedia atau dinonaktifkan.

## 2.3 Komponen Utama

1. **Professional Notepad**
   - Rich Text
   - Markdown
   - Plain Text

2. **Professional Code Editor**
   - Pengalaman editing kode profesional.
   - Syntax highlighting dan language services.
   - IntelliSense dan navigasi kode sesuai dukungan runtime/tooling.
   - Debugger, Terminal, Git, Project Explorer, dan Extensions sesuai kemampuan lingkungan eksekusi.

3. **AI Workspace**
   - AI Assistant
   - AI Editor
   - AI Agent

## 2.4 Target Pengguna

- Pengguna umum yang membutuhkan aplikasi pencatat dan pengelola dokumen.
- Pelajar, mahasiswa, penulis, dan pekerja administrasi.
- Pengguna yang menulis Markdown atau Plain Text.
- Pengembang pemula hingga profesional.
- Pengembang aplikasi dan pengelola proyek.
- Pengguna yang membutuhkan AI untuk produktivitas dan pekerjaan teknis.

## 2.5 Platform

- Web-first.
- Responsive untuk desktop, tablet, dan smartphone.
- PWA sebagai kemampuan distribusi dan penggunaan terpasang.
- Native desktop bukan target MVP.
- Pengalaman mobile harus dirancang secara khusus, bukan sekadar mengecilkan layout desktop.

## 2.6 Bahasa dan Tampilan

- Bahasa antarmuka MVP: Bahasa Indonesia dan Bahasa Inggris.
- Arsitektur harus siap untuk penambahan bahasa.
- Bahasa antarmuka tidak boleh membatasi bahasa dokumen, kode, maupun instruksi AI.
- Dark Theme sebagai default.
- Light Theme dan System Theme tersedia.
- Preferensi tema disimpan dan diterapkan tanpa kilatan tema yang tidak diinginkan.
- Arah visual: Premium Modern — Professional Neutral.
- Linear, Raycast, dan Zed menjadi referensi kualitas pengalaman, bukan untuk disalin.

# 3. Scope Produk dan Prinsip Bisnis

## 3.1 Prinsip Bisnis

**Free First, BYOK Enabled, Community Supported.**

Produk ditujukan agar fitur utama dan fitur tambahan dapat digunakan secara gratis oleh semua pengguna. Tidak ada sistem Freemium/Premium aktif, subscription, paywall fitur, iklan, AI Credits, atau billing dalam ruang lingkup produk saat ini.

Fitur tidak boleh sengaja diturunkan kualitas atau dibatasi untuk memaksa pengguna membayar.

## 3.2 Fitur yang Ditujukan Gratis

- Notepad Rich Text, Markdown, dan Plain Text.
- Professional Code Editor.
- Project Management.
- Terminal, Debugger, dan Git sesuai dukungan runtime.
- Extensions.
- BYOK.
- External Cloud Storage integrations.
- Import dan Export.
- Fitur utama dan fitur tambahan lain yang direncanakan.

Ketersediaan teknis dapat dipengaruhi keterbatasan browser, runtime, provider, API, atau kuota eksternal. Keterbatasan teknis harus dijelaskan secara transparan dan bukan dijadikan paywall terselubung.

## 3.3 Built-in AI dan Biaya

Built-in AI merupakan kemampuan produk yang dapat disediakan oleh Owner. Aktivasi, provider, model, kuota, dan anggarannya sepenuhnya berada dalam kendali Owner. Built-in AI boleh tetap OFF atau belum dikonfigurasi pada tahap awal.

Tidak ada kewajiban Owner untuk membiayai penggunaan AI pengguna. Tidak boleh ada fallback berbayar otomatis.

## 3.4 Community Support

- Donasi bersifat sukarela dan opsional.
- Donasi dapat dilakukan satu kali atau lebih, tanpa kewajiban berulang.
- Donasi tidak memberikan fitur khusus, kuota tambahan, hak istimewa, atau akses eksklusif.
- Informasi target, dana diterima, dan penggunaan dana harus transparan.
- Dana dapat mendukung hosting, domain, storage, bandwidth, keamanan, dan operasional.
- Tidak ada auto-upgrade atau auto-billing.

## 3.5 Persetujuan Biaya

Selama pembangunan dan penggunaan pribadi, target biaya adalah Rp0. Tidak boleh mengaktifkan layanan berbayar, upgrade paket, domain berbayar, API berbayar, atau resource berbayar tanpa persetujuan eksplisit Owner.

Jika batas layanan gratis tercapai, sistem harus mengoptimalkan penggunaan, mempertimbangkan alternatif gratis, menjaga data, dan membatasi layanan terdampak secara aman. Tidak boleh ada tagihan otomatis.

# 4. User Roles & Permission

## 4.1 Jenis Peran

### Guest User
Guest dapat:
- Menggunakan Notepad dan Code Editor inti secara lokal.
- Membuat dan mengelola dokumen serta proyek lokal.
- Melakukan import/export.
- Mengatur preferensi lokal.
- Menggunakan fitur lokal yang tidak memerlukan akun.

Guest tidak memperoleh account cloud sync sampai mendaftar atau masuk.

### Registered User
Registered User memperoleh kemampuan Guest ditambah:
- Sinkronisasi akun dan cloud apabila tersedia.
- Built-in Cloud Storage sesuai kebijakan layanan.
- External Cloud Storage.
- Pengelolaan proyek dan kolaborasi sesuai permission.
- AI jika layanan tersedia.
- BYOK.
- Backup, version history, dan fitur akun/keamanan.

### Owner
Owner mengelola produk melalui Admin Dashboard dan memiliki kontrol global atas layanan. Hak Owner tidak mencakup hak untuk membaca atau mengambil API key BYOK pribadi pengguna, maupun akses otomatis ke konten privat pengguna.

Owner harus menyetujui aktivasi layanan berbayar.

### Administrator
Administrator memperoleh izin sesuai cakupan yang diberikan melalui RBAC. Administrator tidak otomatis memiliki seluruh hak Owner.

## 4.2 Permission dan Security

- Permission mencakup workspace, dokumen, proyek, AI, BYOK, storage, akun, admin, sistem, provider, infrastruktur, keamanan, audit, dan donasi.
- Terapkan least privilege.
- Otorisasi wajib ditegakkan di backend/server, bukan hanya disembunyikan di UI.
- Data pengguna harus terisolasi.
- Aksi sensitif harus dapat diaudit.
- Hak akses harus dapat dicabut.
- Session dan akses harus dikelola secara aman.

# 5. Workspace & Navigation

## 5.1 Tiga Lingkungan Terpisah

1. **User Workspace:** area kerja pengguna.
2. **User Settings:** preferensi, akun, keamanan, storage, AI, dan BYOK milik pengguna.
3. **Admin Dashboard / Owner Control Center:** pengelolaan layanan dan sistem oleh Owner atau administrator berwenang.

Ketiganya harus terpisah secara fungsi, navigasi, dan permission.

## 5.2 Navigasi Utama

- Home
- Notepad
- Code Editor
- Projects
- Files / Explorer
- Favorites
- Recent
- AI Workspace
- Settings

## 5.3 Home

Home dapat menampilkan:
- AI prompt atau akses AI.
- Quick Actions.
- Recent Documents dan Projects.
- Favorites.
- Workspace Overview.
- Sync Status.
- AI Activity Center.

AI prompt tidak boleh menghalangi akses langsung ke editor dan pekerjaan utama.

## 5.4 Layout Responsif

### Desktop
- Header dengan identitas produk, menu, sidebar toggle, quick actions, status cloud, tema, dan profil.
- Collapsible sidebar.
- Main workspace.
- Contextual panels.
- Tab dan panel editor.

### Tablet
- Layout adaptif berdasarkan ukuran dan orientasi.
- Panel dapat disusun ulang atau dijadikan drawer/bottom sheet bila sesuai.

### Mobile
- Desain khusus mobile.
- Touch targets sekurangnya mengikuti target 40px yang ditetapkan dalam strategi produk.
- Navigasi ringkas.
- Panel adaptif dan bottom sheets.
- Keyboard dan editor tidak boleh kehilangan cursor, selection, atau perubahan yang belum disimpan.

## 5.5 Persistensi Workspace

Jika memungkinkan, sistem mempertahankan:
- Modul terakhir.
- Dokumen/proyek aktif.
- Tab dan urutannya.
- Cursor dan selection.
- Scroll position.
- Panel yang terbuka.
- Layout.
- Unsaved changes.

## 5.6 Interaksi Global

- Command Palette.
- Global Search.
- Context Menu.
- Keyboard Shortcuts.
- Notification Center.
- Quick Actions.
- Theme Switching.
- Workspace Switching.

# 6. Professional Notepad Requirements

## 6.1 Tujuan

Professional Notepad menyediakan pengalaman pencatatan profesional dengan tiga mode berbeda: Rich Text, Markdown, dan Plain Text.

## 6.2 Document Management

Pengguna dapat:
- Membuat, membuka, mengedit, dan menyimpan dokumen.
- Mengganti nama, memindahkan, menduplikasi, memfavoritkan, dan menghapus dokumen.
- Mengelola banyak dokumen.
- Melihat Recent dan Favorites.
- Mengetahui status perubahan yang belum disimpan.

Setiap dokumen memiliki identitas unik dan metadata yang diperlukan. Penghapusan harus dapat dipulihkan sesuai kebijakan recycle bin/versioning.

## 6.3 Rich Text

Fitur:
- Bold, italic, underline, strikethrough.
- Text color dan highlight.
- Font family dan font size.
- Heading H1–H6 dan paragraph.
- Bullet list, numbered list, checklist.
- Blockquote dan divider.
- Alignment, indentation, paragraph spacing.
- Undo/redo.
- Tables dengan pengelolaan baris dan kolom.
- Hyperlinks.
- Find/replace.
- Word count, character count, reading time.
- Focus Mode.
- Autosave, crash recovery, version history.
- Export PDF, HTML, TXT.
- Browser print dan preview.

Penyisipan gambar merupakan roadmap, bukan persyaratan MVP.

## 6.4 Markdown

Mode:
- Editor Mode.
- Live Preview.
- Split View.

Baseline kompatibilitas: CommonMark dan GFM.

Fitur:
- Headings.
- Bold, italic, strikethrough.
- Blockquote dan horizontal rule.
- Inline code dan code blocks.
- Lists dan task lists.
- Tables.
- Autolinks.
- Syntax highlighting untuk code blocks.
- Toolbar dan keyboard shortcuts.
- Find/replace.
- Word/character count.
- Undo/redo.
- Autosave dan crash recovery.
- Export Markdown, HTML, PDF, dan print.

## 6.5 Plain Text

Fitur:
- Editing teks murni tanpa rich formatting.
- Find/replace.
- Word/character count.
- Undo/redo.
- Autosave dan crash recovery.
- Version history.
- Focus Mode.
- Pengaturan font family/size.
- Word wrap.
- Line numbers.
- Indentation dan tab size.
- Pengaturan tampilan.

Sistem harus mempertahankan Unicode, line endings, dan encoding yang didukung serta memberikan penanganan yang jelas jika format tidak dapat dipertahankan.

## 6.6 Konversi Mode

Konversi antar-mode dapat dikembangkan sebagai roadmap. Jika konversi berpotensi menghilangkan format atau struktur, pengguna harus diberi peringatan dan kesempatan membatalkan.

## 6.7 Offline, Sync, dan Recovery

- Perubahan disimpan secara lokal secepat mungkin.
- Editing tetap dapat dilakukan offline.
- Sinkronisasi berjalan ketika koneksi tersedia.
- Status penyimpanan dan sinkronisasi harus mencerminkan kondisi aktual.
- Status kanonis meliputi:
  - Saved Locally.
  - Saving.
  - Pending Sync.
  - Syncing.
  - Synced.
  - Sync Error.
  - Conflict Detected.
- Offline merupakan kondisi konektivitas, bukan status keberhasilan penyimpanan atau sinkronisasi.
- Unsynced changes tidak boleh hilang.
- Konflik harus ditangani tanpa silent overwrite.
- Version history dan restore harus aman.

## 6.8 Roadmap Notepad

- Image insertion.
- Advanced PDF/DOCX/XLSX editing.
- Spreadsheet/data viewer.
- Mode conversion yang lebih lengkap.

# 7. Professional Code Editor Requirements

## 7.1 Tujuan

Professional Code Editor menyediakan pengalaman IDE-like untuk membuat, membaca, mengedit, menavigasi, menguji, dan mengelola kode. Fungsi inti editor harus tetap berjalan tanpa AI.

## 7.2 Bahasa Pemrograman

Bahasa yang ditargetkan:
HTML, CSS, JavaScript, TypeScript, Python, PHP, Java, Go, C#, Rust, C, C++, Assembly, JSON, XML, YAML, SQL, Bash, Shell, PowerShell, Markdown, TOML, Dockerfile, Ruby, Swift, dan Kotlin.

Dukungan aktual tiap bahasa bergantung pada language package, runtime, LSP, dan tooling yang tersedia.

## 7.3 Editing Features

- Syntax highlighting.
- Auto language detection dan manual selection.
- Bracket matching.
- Auto-closing brackets dan quotes.
- Code folding.
- Auto-indent.
- Comment/uncomment.
- Multiple cursors.
- Find/replace dan regex.
- Code formatting.
- Quick fixes.
- Refactoring yang didukung tooling.

## 7.4 IntelliSense dan Language Services

- Code completion.
- Variable/function suggestions.
- Parameter hints.
- Import suggestions.
- Hover documentation.
- Type information.
- Contextual completion.

Kemampuan yang memerlukan LSP atau tooling eksternal harus menunjukkan status dan keterbatasan sebenarnya. Jangan menampilkan simulasi seolah-olah language service aktif.

## 7.5 Code Navigation

- Go to definition/declaration.
- Find references.
- Rename symbol.
- Go to line.
- Symbol search.
- Peek definition.

## 7.6 Diagnostics & Problems

- Menampilkan error, warning, info, dan hint dari sumber pemeriksaan aktual.
- Navigasi ke lokasi masalah.
- Quick fixes jika tersedia.
- Tidak boleh mengarang diagnostics.

## 7.7 Debugger

Kemampuan yang ditargetkan:
- Breakpoints.
- Step over, step into, step out.
- Continue dan pause.
- Variables.
- Call stack.
- Watch expressions.
- Debug console.
- Conditional dan exception breakpoints.

Eksekusi kode pengguna wajib menggunakan runtime terisolasi/sandbox. Kode pengguna tidak boleh dijalankan pada proses utama aplikasi atau server utama tanpa isolasi yang sesuai.

Untuk pembangunan dan penggunaan pribadi, prioritaskan eksekusi lokal atau browser-based yang aman. Hosted execution berbayar tidak boleh diaktifkan tanpa persetujuan Owner.

## 7.8 Terminal

Kemampuan:
- Interactive shell.
- Bash dan shell yang sesuai runtime.
- Operasi direktori dan file.
- Dependency installation.
- Menjalankan dan menghentikan proses.
- Multiple sessions.
- Realtime output.
- Integrasi dengan AI Agent dan Debugger sesuai permission.

PowerShell hanya tersedia jika runtime Windows memang tersedia. Terminal harus memiliki sandbox, resource limits, permission, dan konfirmasi untuk tindakan berisiko.

## 7.9 Git

Kemampuan yang ditargetkan:
- Init, clone, fetch, pull, push.
- Stage dan unstage.
- Commit.
- Branch management.
- Merge dan rebase.
- Diff dan history.
- Conflict resolution.
- Integrasi GitHub/GitLab.
- SSH/HTTPS.
- .gitignore.

Aksi berisiko seperti force push atau operasi yang dapat menghilangkan perubahan harus memerlukan konfirmasi.

## 7.10 Project Explorer

- Hierarchical file/folder view.
- Create, open, rename, move, delete.
- Drag and drop.
- Tabs.
- Favorites dan Recent.
- File search.
- Context menus.
- Multi-project.
- Git status.
- Restore tabs.
- Perlindungan unsaved changes.

## 7.11 Extensions

Kategori:
- Language packs.
- Themes dan icon themes.
- Formatters dan linters.
- Debuggers.
- Snippets.
- Integrations.
- Marketplace extensions.
- Custom commands.

Pengguna dapat browse, install, enable, disable, update, uninstall, dan configure extension. Extension harus memiliki metadata, versi, kompatibilitas, lisensi, dan deklarasi permission.

## 7.12 Productivity & Settings

- Split editor.
- Multipanel.
- Minimap.
- Breadcrumbs.
- Outline.
- Problems panel.
- Search across files.
- Keyboard shortcuts.
- Command Palette.
- Zen/Focus Mode.
- Persistent layout.

Pengaturan:
- Font, ligatures, line height.
- Tab size dan word wrap.
- Line numbers.
- Bracket colorization.
- Autosave dan autoformat.
- Minimap.
- Cursor.
- Theme dan syntax colors.
- User/project settings.

## 7.13 Mobile Code Editor

Mobile harus menyediakan pengalaman editing adaptif:
- Editor focus.
- Explorer, Terminal, AI, dan Debugger sebagai panel, layar, atau bottom sheet.
- Keyboard accessory bar.
- Portrait dan landscape.
- Mempertahankan cursor, selection, tab, dan unsaved changes.
- Editing, autocomplete, search, navigation, Explorer, AI, Terminal, Debugger, dan Git sesuai dukungan runtime.

## 7.14 Roadmap

Real-time collaboration dan kemampuan IDE lanjutan dapat dikembangkan bertahap. Arsitektur harus memungkinkan penambahan tanpa merusak fungsi inti.

# 8. AI Capabilities

## 8.1 Tiga Lapisan AI

1. AI Assistant.
2. AI Editor.
3. AI Agent.

Ketiganya memiliki tujuan dan tingkat kewenangan berbeda.

## 8.2 AI Assistant

Dapat membantu:
- Tanya jawab.
- Penjelasan.
- Ringkasan.
- Brainstorming.
- Bantuan riset.
- Terjemahan.
- Panduan menulis.
- Panduan teknis dan pemrograman.

Assistant menggunakan konteks sesuai pilihan pengguna dan permission yang berlaku.

## 8.3 AI Editor

Untuk teks:
- Generate.
- Rewrite.
- Improve.
- Translate.
- Organize.

Untuk kode:
- Generate.
- Explain.
- Fix.
- Refactor.
- Optimize.
- Review.

Konteks dapat berupa selected text, current document, file tertentu, selected files, atau project context yang dipilih dan diizinkan pengguna.

Perubahan harus ditampilkan sebagai preview/diff. Pengguna dapat accept, reject, atau meminta revisi. AI tidak boleh mengubah konten secara diam-diam.

## 8.4 AI Agent

AI Agent dapat menjalankan tugas multi-langkah sesuai permission:
- Membuat rencana.
- Memeriksa file yang diizinkan.
- Membuat dan mengedit file.
- Menjalankan tools/tests yang diizinkan.
- Melaporkan hasil secara akurat.

Siklus kerja:
1. Plan.
2. Permission check.
3. Approval jika diperlukan.
4. Execute.
5. Verify.
6. Report.

Agent mendukung checkpoint, pause, resume, dan stop.

Tingkat otonomi:
- Assisted.
- Approval-Based.
- Controlled Execution.

Aksi sensitif dan destruktif memerlukan konfirmasi sesuai kebijakan.

## 8.5 Tool Permissions

Permission granular dapat mencakup:
- Read.
- Search.
- Create.
- Edit.
- Delete.
- File system.
- Terminal.
- Execution.
- Git.
- External integrations.

## 8.6 Context & Privacy

- Tidak mengirim seluruh dokumen/workspace secara otomatis.
- Pengguna menentukan konteks dan cakupan data.
- AI hanya mengakses resource sesuai permission.
- Pengguna diberi transparansi mengenai konteks yang dikirim.
- Secrets, credentials, dan API keys harus dikecualikan.
- Tidak boleh mengklaim provider tidak menyimpan data atau tidak menggunakannya untuk training sebelum kebijakannya diverifikasi.

## 8.7 AI Activity Center

Menampilkan:
- Active tasks.
- Completed tasks.
- Failed tasks.
- Paused tasks.
- Pending approvals.
- Progress.
- History dan hasil.

## 8.8 Error Handling

Sistem harus menangani provider errors, tool errors, rate limits, timeout, context limits, dan partial completion. Pekerjaan/checkpoint harus dipertahankan jika memungkinkan. AI tidak boleh mengklaim berhasil tanpa verifikasi.

## 8.9 MVP dan Roadmap

MVP:
- Assistant chat dan context terbatas.
- Editor untuk bantuan menulis/kode dan review perubahan.
- Agent untuk perencanaan dan tugas multi-langkah dasar, akses file sesuai permission, checkpoint, dan laporan.

Roadmap:
- Advanced autonomy.
- Parallel/multi-agent workflows.
- Long-running task recovery.
- Advanced orchestration.

# 9. AI Provider & BYOK Requirements

## 9.1 Pemisahan Sistem

**Built-in AI dan BYOK merupakan dua sistem terpisah sepenuhnya.**

Pemisahan mencakup:
- Credentials.
- Configuration.
- Request processing.
- Routing.
- Usage tracking.
- Budget controls.
- Error handling.
- Logging.
- Permissions.
- Service controls.

Development AI yang digunakan coding agent juga terpisah dari Product AI.

## 9.2 Built-in AI

- Dikelola Owner.
- Owner menentukan provider, model, aktivasi, kuota, budget, dan rate limits.
- Memiliki master ON/OFF di Admin Dashboard.
- Memiliki switch terpisah untuk Assistant, Editor, dan Agent.
- Memiliki Emergency Kill Switch.
- Dapat tidak diaktifkan pada rilis awal.
- Jika OFF, tidak boleh ada request baru yang menimbulkan biaya Built-in AI.
- Tidak boleh otomatis menggunakan provider berbayar lain.

## 9.3 BYOK — User Scoped

BYOK tersedia bagi setiap pengguna dan bersifat **per akun pengguna**, bukan shared API.

- Setiap akun memiliki konfigurasi provider dan API key sendiri.
- Satu akun dapat menghubungkan beberapa provider.
- Penggunaan, kuota, dan biaya mengikuti akun provider milik pengguna.
- API key tidak dibagikan melalui collaboration atau workspace sharing.
- Pengguna lain dan Owner/Admin tidak boleh membaca, mengambil, atau menggunakan API key tersebut.
- Kolaborasi tidak memberikan akses terhadap kredensial BYOK pengguna lain.

## 9.4 Provider

Provider yang dapat dievaluasi:
- OpenAI.
- Gemini.
- Claude.
- OpenRouter.
- API lain yang kompatibel.

Daftar tersebut merupakan kandidat, bukan keputusan bahwa semuanya pasti tersedia pada MVP. Setiap integrasi harus dievaluasi berdasarkan API compatibility, terms, harga, privacy, capability, dan ketersediaan.

## 9.5 Provider Abstraction & Routing

Sistem harus mendukung adapter/provider abstraction agar provider dapat ditambah atau diganti.

Pengguna dapat mengatur:
- Provider dan model.
- Default model.
- Model discovery atau manual model ID jika diperlukan.
- Prioritas provider.
- Manual/automatic routing.
- Task-to-model selection.
- Fallback rules.

Routing mempertimbangkan capability, tool calling, context size, coding suitability, availability, limits, dan prioritas pengguna.

### 9.5.1 AI Model Benchmark & Qualification

Sistem pengelolaan provider dan model AI harus memiliki mekanisme evaluasi dan kualifikasi model berdasarkan kemampuan aktual, bukan hanya nama provider, popularitas, atau klaim pemasaran.

Evaluasi model dapat mencakup:
- Kualitas dan akurasi jawaban.
- Kemampuan reasoning dan problem solving.
- Kemampuan coding, debugging, dan refactoring.
- Kemampuan tool/function calling.
- Kemampuan mengikuti instruksi dan menghasilkan structured output.
- Context window dan kemampuan menangani konteks panjang.
- Kecepatan respons dan latency.
- Stabilitas, availability, rate limits, dan reliability.
- Kebijakan privasi, data retention, dan penggunaan data provider.
- Biaya penggunaan serta ketersediaan free-tier/API gratis.

Hasil benchmark harus dicatat dan dapat digunakan untuk menentukan kelayakan model berdasarkan jenis pekerjaan. Kualifikasi tidak boleh hanya menghasilkan satu model terbaik untuk seluruh tugas. Model dapat memiliki kategori kelayakan berbeda, misalnya general assistant, coding, reasoning, long-context, dan agent/tool execution.

Hasil evaluasi harus dapat diperbarui ketika provider, model, API, kebijakan, atau kemampuan teknis berubah. Benchmark harus menggunakan metode dan tugas uji yang relevan, mencatat tanggal serta versi model/provider, dan membedakan hasil pengujian internal dari klaim provider.

### 9.5.2 User-Controlled Provider & Model Cost Preference (Product AI)

Pemilihan provider dan model untuk Product AI (AI Assistant, AI Editor, dan AI Agent yang digunakan pengguna) harus mengikuti preferensi dan konfigurasi masing-masing pengguna. Produk tidak boleh memaksakan prioritas API/model gratis maupun berbayar secara global kepada pengguna.

- Pengguna dapat memilih provider/model tertentu atau mengatur preferensi routing, misalnya mengutamakan opsi gratis, mengutamakan model berbayar, memilih manual, atau menggunakan urutan prioritas provider/model yang ditentukan sendiri, sepanjang didukung provider dan konfigurasi produk.
- Router harus menghormati pilihan eksplisit atau model/provider yang dipatok (pinned) pengguna. Pilihan tersebut tidak boleh diam-diam diganti demi mengejar opsi gratis, performa, atau alasan routing lainnya.
- Jika pengguna memilih preferensi mengutamakan opsi gratis, sistem harus memeriksa status gratis, kuota, rate limit, context window, kapasitas, dan ketersediaan yang dapat diverifikasi. Jika tidak ada opsi gratis yang memenuhi kebutuhan, sistem harus menjelaskan kondisi tersebut dan tidak beralih ke layanan berbayar tanpa izin yang sesuai.
- Jika pengguna memilih provider/model berbayar atau preferensi mengutamakan opsi berbayar, penggunaan tetap harus terbatas pada provider yang telah dihubungkan, konfigurasi, batas penggunaan, dan persetujuan biaya yang diberikan pengguna. Preferensi berbayar bukan izin untuk menimbulkan biaya tak terbatas atau biaya baru di luar persetujuan.
- Sistem tidak boleh melakukan paid fallback, mengganti provider/model ke layanan berbayar, atau menimbulkan biaya tanpa persetujuan eksplisit pengguna.
- Penggunaan BYOK mengikuti akun, ketentuan, kuota, dan kebijakan biaya provider milik pengguna. Biaya dan penggunaan ditampilkan berdasarkan data provider yang tersedia dan dapat dipercaya; informasi yang tidak tersedia tidak boleh direkayasa.
- Untuk Built-in AI, pilihan pengguna tetap dibatasi oleh provider/model yang diaktifkan Owner, kuota, budget, dan kontrol operasional yang berlaku. Preferensi pengguna tidak dapat melewati kontrol global Owner.

Ketentuan prioritas API/model gratis untuk Development AI yang digunakan membangun dan memelihara produk merupakan kebijakan terpisah. Ketentuan tersebut tidak boleh diterapkan sebagai kewajiban Free-First pada Product AI pengguna.

## 9.6 Fallback

- Fallback hanya ke provider yang telah dihubungkan pengguna dan diizinkan.
- Provider/model harus kompatibel dengan tugas.
- Pengguna dapat memilih fallback manual, otomatis, atau none jika didukung.
- Tidak ada fallback berbayar tanpa persetujuan eksplisit.
- BYOK tidak boleh diam-diam dialihkan ke Built-in AI.
- Jika semua provider gagal, pekerjaan/checkpoint dipertahankan dan status dijelaskan.

Rate limit (misalnya HTTP 429), provider outage, timeout, dan error lain harus ditangani secara transparan. Tidak boleh menjanjikan failover sempurna.

## 9.7 Global BYOK Control

Admin Dashboard memiliki global BYOK ON/OFF yang terpisah dari Built-in AI.

Jika BYOK OFF:
- Pengguna tidak dapat memulai request BYOK baru.
- Konfigurasi dan API key pengguna tidak dihapus.
- Built-in AI tidak otomatis diaktifkan.
- Tidak ada routing diam-diam dari BYOK ke Built-in AI.
- Perubahan dicatat dalam audit log.

Owner tidak dapat melihat atau mengambil API key pribadi pengguna.

## 9.8 MVP

- Multiple provider configurations.
- Secure API key handling.
- Connection test.
- Model selection.
- Manual dan basic automatic routing.
- Provider priority.
- Basic fallback sesuai izin.
- Usage/status visibility sejauh provider mendukung.
- Owner global switch Built-in AI dan BYOK yang terpisah.

# 10. Storage, Cloud & Synchronization

## 10.1 Tiga Kategori Storage

1. Local Storage.
2. Built-in Cloud Storage.
3. External Cloud Storage / BYO Cloud Storage.

## 10.2 Local-First

- Pengguna dapat mengedit offline.
- Perubahan disimpan lokal segera.
- Unsynced work dipertahankan.
- Sync queue diproses ketika online.
- Crash recovery tersedia.
- Status penyimpanan/sinkronisasi ditampilkan secara akurat.

## 10.3 Built-in Cloud

Menyediakan penyimpanan dan sinkronisasi akun sesuai kapasitas dan kebijakan layanan. Jika kuota penuh:
- Data lokal tetap dipertahankan.
- Pengguna diberi notifikasi.
- Tidak ada penghapusan otomatis.
- Tidak ada auto-charge atau auto-upgrade.
- External Storage dapat ditawarkan sebagai alternatif.
- Sync terdampak dapat dijeda secara aman.

## 10.4 External Cloud Storage

Provider yang dapat dievaluasi:
- Google Drive.
- OneDrive.
- Dropbox.
- Nextcloud.
- Provider lain yang memenuhi persyaratan.

External Cloud Storage harus tersedia bagi pengguna Free maupun pengguna lain tanpa tier restriction.

Kemampuan yang ditargetkan:
- Menghubungkan beberapa provider.
- Browse dan memilih file.
- Open/edit/save back sesuai dukungan API.
- Memindahkan file antar lokasi/provider jika didukung.
- Local cache.
- Offline access.
- Conflict detection/resolution.
- Sync status.
- Disconnect kapan saja.

Kredensial dan akun eksternal tetap milik pengguna. Hormati OAuth, least privilege, provider limits, app verification, dan terms. External storage tidak menggantikan kebutuhan backend/hosting produk dan tidak boleh diklaim unlimited/free tanpa bukti.

## 10.5 Synchronization & Conflict

Status penyimpanan dan sinkronisasi menggunakan istilah kanonis berikut:

- Saved Locally: perubahan telah berhasil disimpan pada perangkat.
- Saving: proses penyimpanan lokal sedang berlangsung.
- Pending Sync: perubahan sudah tersimpan secara lokal dan menunggu giliran sinkronisasi.
- Syncing: proses pengiriman atau penerimaan perubahan sedang berlangsung.
- Synced: perubahan telah berhasil disinkronkan dengan tujuan penyimpanan.
- Sync Error: proses sinkronisasi mengalami kegagalan dan membutuhkan penanganan atau percobaan ulang.
- Conflict Detected: terdapat perubahan yang bertentangan dan membutuhkan resolusi.

Offline merupakan kondisi koneksi yang ditampilkan secara terpisah. Ketika offline, perubahan tetap harus disimpan secara lokal dan dapat berada dalam kondisi Pending Sync.

Konflik harus menyediakan pilihan yang sesuai, seperti mempertahankan local, cloud, kedua salinan, atau manual merge.

Tidak boleh ada silent overwrite atau penghapusan perubahan yang belum berhasil disinkronkan.

## 10.6 Guest dan Registered User

Guest menggunakan local storage dan import/export. Setelah mendaftar, pengguna dapat memigrasikan data lokal ke akun.

Migrasi harus:
- Memilih data yang akan dipindahkan.
- Mendeteksi duplikasi.
- Memeriksa kapasitas.
- Memigrasikan struktur dan metadata yang didukung.
- Memverifikasi hasil.
- Mempertahankan data lokal jika migrasi gagal.

## 10.7 Backup, Restore & Portability

- Backup dan restore.
- Version history.
- Deleted file recovery.
- Workspace/project export.
- Pemindahan data.
- Penghapusan data sesuai permintaan.
- Tidak ada data lock-in.

# 11. Account, Authentication & Onboarding

## 11.1 Guest Mode

Guest dapat menggunakan fungsi inti secara lokal tanpa dipaksa membuat akun. Cloud sync akun memerlukan akun.

## 11.2 Authentication MVP

- Email registration/login.
- Email verification.
- Google Sign-In.
- Forgot/reset password.
- Logout.
- Profile.
- Session/device management.
- Account security.
- Account deletion.

## 11.3 Guest-to-Account Migration

Migrasi harus menjaga struktur, isi, dan metadata yang didukung. Sistem memeriksa duplikasi dan kapasitas, memverifikasi hasil, serta tidak menghapus data lokal jika gagal.

## 11.4 Account Data & Deletion

Pengguna dapat mengelola profile, sessions, connected services, export data, dan menghapus akun melalui proses konfirmasi dan re-authentication yang sesuai.

Penghapusan akun produk tidak otomatis menghapus akun atau data pengguna di provider eksternal.

## 11.5 Onboarding

Alur:
- Welcome.
- Guest/Register/Login.
- Memilih Notepad, Code Editor, atau keduanya sebagai preferensi, bukan pembatasan akses.
- Pengenalan fitur.
- Pengenalan AI dan storage secara opsional.
- Tutorial yang dapat dilewati dan dibuka kembali.
- Quick actions dan sample content.

# 12. Security, Privacy & Data Protection

## 12.1 Security Principles

- Security by design.
- Least privilege.
- Server-side authorization.
- User/data isolation.
- Secure session management.
- Encryption in transit dan at rest.
- Secrets management.
- Auditability.
- Safe recovery dan deletion.

## 12.2 Data Isolation

Data pengguna, dokumen, proyek, workspace, dan resource harus diisolasi berdasarkan akun dan permission. Owner/Admin tidak memperoleh akses otomatis ke konten privat.

## 12.3 BYOK Key Protection

- API key tidak boleh disimpan plaintext.
- API key tidak boleh muncul dalam logs, analytics, error reports, atau UI admin.
- Owner/Admin tidak boleh membaca atau mengekstrak key.
- Key tidak dibagikan antar pengguna.
- Key tidak dikirim ke AI context.
- Akses key hanya untuk request yang sah dan sesuai konfigurasi pengguna.

## 12.4 AI Privacy

- Context minimization.
- Tidak ada whole-workspace upload default.
- User control dan transparency.
- Permission-aware access.
- Secrets redaction.
- Kebijakan retention/training provider harus diperiksa, bukan diasumsikan.

## 12.5 Agent, Terminal & Execution Security

- Isolated sandbox/runtime.
- Resource limits.
- Permission allowlists.
- Approval untuk operasi berisiko.
- Prompt injection resistance.
- File contents dan tool outputs diperlakukan sebagai untrusted data.
- Tidak menjalankan kode pengguna pada main app/server process tanpa isolasi.

## 12.6 External Integrations & Extensions

- OAuth token protection.
- Least-privilege scopes.
- Revocation/disconnect.
- Extension permission declarations.
- Isolation dan resource limits.
- No access to BYOK secrets.
- Compatibility dan supply-chain checks.

## 12.7 Web & Application Security

Perlindungan terhadap risiko yang relevan, termasuk XSS, CSRF, SSRF, injection, brute force, unauthorized access, file upload abuse, rate-limit bypass, dan security misconfiguration.

## 12.8 Audit, Backup & Incident Response

- Audit log untuk admin actions dan security events.
- Jangan mencatat secrets atau konten privat yang tidak diperlukan.
- Backup dan recovery harus aman.
- Data deletion dan retention harus jelas.
- Sediakan incident handling, alerting, vulnerability management, dan security testing.

Tidak boleh memberikan klaim keamanan absolut yang tidak dapat dibuktikan.

# 13. Global Features & Productivity

## 13.1 Global Search

Search lintas:
- Documents.
- Files/folders.
- Code.
- Projects.
- AI history.
- Settings.

Hasil harus mengikuti permission pengguna.

## 13.2 Notification Center

Notifikasi dapat mencakup:
- Sync dan conflict.
- Agent tasks.
- Pending approvals.
- Execution.
- Git.
- Extensions.
- Account/security.
- System events.

Mendukung read status, filter, dan preferensi notifikasi.

## 13.3 Backup & Version History

- Autosave.
- Crash recovery.
- Document/code history.
- Restore preview.
- Diff jika didukung.
- Deleted file recovery.
- Recycle bin.
- Workspace/project export.

Restore harus aman dan tidak diam-diam menimpa perubahan lebih baru.

## 13.4 User Settings

Kategori:
- Appearance.
- Language.
- Workspace.
- Notepad.
- Code Editor.
- AI.
- BYOK.
- Shortcuts.
- Notifications.
- Storage/sync.
- Privacy/security.
- Import/export.

Bedakan local, account, dan project settings.

## 13.5 Accessibility & Responsiveness

Target aksesibilitas: WCAG 2.2 AA. Perhatikan keyboard navigation, screen reader, contrast, touch targets, dan responsive layout.

# 14. Collaboration & Sharing

## 14.1 Workspace Types

- Personal Workspace.
- Shared Workspace.

## 14.2 Sharing

Pengguna dapat berbagi resource terpilih seperti dokumen, file, folder, atau proyek melalui undangan akun/email atau controlled links.

Default harus private/restricted, bukan public.

## 14.3 Collaboration Roles

- Owner.
- Editor.
- Commenter.
- Viewer.

Permission berlaku pada resource yang sesuai dan ditegakkan di backend.

## 14.4 Collaboration Features

- Comments/discussions.
- Activity history.
- Sync dan conflict handling.
- Ownership transfer.
- Leave/remove from workspace.

Real-time editing, presence, dan shared cursors merupakan roadmap, tetapi arsitektur harus dapat mendukung pengembangan tersebut.

## 14.5 AI & BYOK dalam Collaboration

AI harus mengikuti permission dan konteks resource. BYOK tetap privat per pengguna. AI request menggunakan provider/key milik pengguna yang menjalankan request; kredensial tidak dibagikan melalui collaboration.

# 15. Extensions, Plugins & Ecosystem

## 15.1 Extension Capabilities

Ekstensi dapat memperluas:
- Language support dan LSP.
- Formatters/linters.
- Debuggers.
- Snippets.
- Themes dan icon themes.
- Productivity.
- AI integrations.
- External integrations.
- Import/export.
- Custom commands.

## 15.2 Extension Management

Pengguna dapat browse, install, enable, disable, update, uninstall, dan configure. Informasi versi, compatibility, license, developer, changelog, dan permission harus tersedia.

## 15.3 Marketplace

Marketplace dapat menyediakan pencarian, kategori, metadata, laporan, dan pengelolaan publikasi. Extension pihak ketiga dapat memiliki lisensi dan ketentuannya sendiri.

Produk tidak menerapkan subscription/paywall untuk fitur inti atau hak istimewa donor.

## 15.4 Security & Governance

- Permission declarations.
- Sandbox/isolation.
- Resource limits.
- Network, file/workspace, terminal, Git, dan AI permissions.
- No access to BYOK secrets.
- Compatibility checks.
- Failure isolation.
- Marketplace moderation dan review sesuai tahap pengembangan.

## 15.5 SDK & Community

Extension SDK dan dokumentasi developer dapat disediakan bertahap. Kontribusi harus mematuhi lisensi, keamanan, dan kebijakan produk.

# 16. Admin Dashboard & System Management

## 16.1 Pemisahan Lingkungan

Admin Dashboard terpisah dari User Workspace dan User Settings. Hanya Owner dan administrator dengan permission yang sesuai yang dapat mengaksesnya.

## 16.2 Admin Principles

- Role-based access control.
- Least privilege.
- Audit log.
- Sensitive-action confirmation.
- User data protection.
- No automatic billing.
- Extensible controls.

Owner/Admin tidak boleh menggunakan akses admin sebagai alasan untuk membaca konten privat atau BYOK keys pengguna.

## 16.3 Dashboard Areas

1. **Overview:** Product Health, Active Users, Service Status, Built-in AI, BYOK, provider, storage/infrastructure, security alerts, errors, backups, donations, maintenance.
2. **AI Management:** Built-in AI master switch, Assistant/Editor/Agent switches, provider/model, routing, quotas, budget, rate limits, kill switch, dan global BYOK ON/OFF yang terpisah.
3. **Feature Management:** global feature switches, feature flags, rollout, maintenance, permissions, beta/experimental status.
4. **Storage & Cloud Management:** local/cloud policy, external integrations, sync, backup, recovery, storage health.
5. **Infrastructure Management:** hosting, database, storage, API, bandwidth, jobs, queues, resource use, free-tier alerts, cost monitoring.
6. **User Management:** account status, recovery, access, roles, sessions, security events, abuse prevention, support.
7. **Security Management:** auth, permissions, rate limits, alerts, audit, incidents, backup verification, retention.
8. **Integration Management:** AI providers, cloud providers, GitHub/GitLab, auth, marketplace, external APIs.
9. **System & Maintenance:** maintenance mode, service status, app version, logs, errors, jobs, backup schedule, recovery, announcements.
10. **Community & Donation Management:** donation target, received funds, history, usage, expenses, transparency.
11. **Analytics & Reporting:** privacy-preserving usage, performance, reliability, errors, infrastructure, AI, storage, donations.
12. **Future Management:** multi-admin, advanced RBAC, rollout, A/B tests, localization, plugin approval, marketplace moderation, compliance, disaster recovery, advanced automation.

## 16.4 Built-in AI and BYOK Admin Controls

Built-in AI dan BYOK harus memiliki kontrol global terpisah.

Built-in AI:
- Master ON/OFF.
- Assistant/Editor/Agent switches.
- Provider/model/routing.
- Quota/budget/rate limit.
- Emergency kill switch.

BYOK:
- Global ON/OFF.
- Jika OFF, request BYOK baru tidak dapat dimulai.
- User configuration/key tetap dipertahankan.
- Built-in AI tidak otomatis aktif.
- Owner tidak dapat melihat atau mengambil key pengguna.

## 16.5 Implementation Priority

MVP:
- Secure admin access.
- Owner role.
- Basic overview.
- Built-in AI master and sub-switches.
- BYOK global switch.
- Basic provider/feature management.
- Basic infrastructure monitoring.
- Basic user management.
- Audit logs.
- Maintenance mode.

Future-ready:
- Advanced RBAC.
- Advanced provider routing.
- Detailed usage.
- Storage provider management.
- Advanced security.
- Donation reporting.

Roadmap:
- Multi-admin.
- Advanced analytics.
- A/B testing.
- Plugin approval.
- Compliance.
- Disaster recovery dashboard.
- Advanced automation/policies.

# 17. Performance, Reliability & Scalability

## 17.1 Performance

Aplikasi harus responsif dalam loading, navigasi, editing, search, save, sync, dan interaksi AI. Target numerik ditetapkan setelah baseline dan pengujian, bukan angka arbitrer.

## 17.2 Reliability

- Fungsi inti tetap tersedia saat AI tidak tersedia.
- Editing lokal tetap berjalan saat cloud unavailable.
- Unsynced changes dipertahankan.
- Error dan status ditampilkan dengan benar.
- Tidak ada false success.
- Background tasks memiliki status dan error handling.

## 17.3 Data Integrity & Durability

- Autosave dan recovery.
- Safe sync.
- Conflict handling.
- Backup dan restore.
- No silent overwrite.
- Verifikasi operasi penting.

## 17.4 AI & Agent Reliability

- Provider/tool errors ditangani.
- Checkpoint untuk tugas panjang.
- Permission diperiksa.
- Hasil diverifikasi.
- Laporan agent harus sesuai hasil aktual.

## 17.5 Scalability

Arsitektur harus modular dan dapat ditingkatkan tanpa memaksakan microservices yang tidak diperlukan. Perluasan kapasitas tidak boleh mengorbankan isolasi pengguna, keamanan, atau integritas data.

## 17.6 Resource & Cost Efficiency

- Efisiensi resource.
- Monitoring kuota.
- No automatic paid services.
- No hidden charges.
- Free-tier constraints ditangani dengan graceful degradation.

## 17.7 Compatibility & Observability

Uji browser/platform yang ditargetkan: Chrome, Edge, Firefox, Safari, iOS Safari, dan PWA sejauh didukung. Monitoring harus menjaga privasi dan tidak mengumpulkan data berlebihan.

## 17.8 Success Metrics

North Star Metric: **Successful Work Sessions** — pengguna menyelesaikan pekerjaan yang dimaksud tanpa kehilangan data atau hambatan kritis.

Supporting metrics:
- Performance.
- Reliability.
- Data safety.
- Sync quality.
- Usability.
- AI quality.
- Agent safety.
- Accessibility.
- Mobile experience.
- Satisfaction.
- Infrastructure cost efficiency.
- Feature/storage reliability.
- Security.

Target metrik dibagi menjadi Release Gate, Quality Target, dan Long-Term Target. Nilai numerik ditentukan melalui baseline dan pengujian.

# 18. Quality Assurance, Testing & Acceptance

## 18.1 QA Principles

- Test before release.
- Evidence-based completion.
- No fake functionality.
- No silent failure.
- Regression protection.
- Security by testing.
- Data integrity first.
- Documented results.

## 18.2 Testing Levels

- Unit testing.
- Integration testing.
- API testing.
- Database testing.
- Component testing.
- End-to-end testing.
- Security testing.
- Performance testing.
- Compatibility testing.
- Accessibility testing.
- Recovery testing.

## 18.3 Functional Testing

Pengujian harus mencakup Notepad, Code Editor, AI Assistant/Editor/Agent, storage/sync, collaboration, account, extensions, dan Admin Dashboard.

Fitur yang membutuhkan runtime/provider harus diuji terhadap layanan aktual. Tidak boleh dianggap lulus berdasarkan UI mock atau simulasi.

## 18.4 Security Testing

Mencakup:
- Authentication/session.
- User/data isolation.
- BYOK isolation dan key protection.
- Built-in AI/BYOK separation.
- Context permission.
- Agent permission.
- Prompt injection resistance.
- Sandbox.
- OAuth.
- Extension security.
- Common web vulnerabilities.
- Rate limiting.
- Backup/deletion.

## 18.5 Data & Recovery Testing

Uji:
- Crash.
- Offline editing.
- Sync interruption.
- Quota exhaustion.
- Provider failures.
- Concurrent edits.
- Conflict resolution.
- Backup/restore.
- Guest migration.
- Update/migration recovery.

## 18.6 AI & Agent Testing

Uji context scope, permissions, provider routing, timeout, rate limits, fallback rules, checkpoints, partial completion, tool errors, dan akurasi laporan.

## 18.7 Performance, Compatibility & Accessibility

Uji performa, browser/platform, responsive behavior, keyboard navigation, screen reader, contrast, dan target WCAG 2.2 AA.

## 18.8 Bug Severity

- P0 Critical.
- P1 High.
- P2 Medium.
- P3 Low.

Bug yang berdampak pada keamanan, kehilangan data, atau akses lintas pengguna harus mendapat prioritas tertinggi.

## 18.9 Test Evidence & Status

Status:
- Not Tested.
- In Progress.
- Passed.
- Failed.
- Blocked.
- Not Applicable.

Hasil pengujian harus memiliki bukti yang dapat ditelusuri. Fitur belum dianggap selesai hanya karena kode telah dibuat.

## 18.10 AI Coding Agent QA Rules

AI coding agent harus:
- Membaca dokumentasi proyek.
- Menghormati keputusan arsitektur yang disetujui.
- Menjalankan test yang relevan.
- Tidak memalsukan hasil.
- Memperbarui dokumentasi/checkpoint.
- Menyatakan pekerjaan yang belum selesai.
- Meminta persetujuan sebelum mengubah keputusan besar.

Definition of Done harus mencakup implementasi, pengujian, review, dokumentasi, dan checkpoint.

### 18.10.1 Context-Efficient, Request-Efficient, Token-Efficient Development

Seluruh proses pengembangan berbantuan AI harus menerapkan prinsip efisiensi konteks, request, dan token tanpa mengurangi kualitas, keamanan, kelengkapan fitur, maupun ketepatan implementasi.

AI coding agent wajib:
- Mempertahankan dokumentasi proyek secara lengkap dan terstruktur.
- Membaca hanya dokumen serta bagian dokumentasi yang relevan dengan tugas yang sedang dikerjakan.
- Menggunakan `PROJECT_INDEX.md` dan `AI_ONBOARDING.md` sebagai panduan awal untuk memahami struktur dan menemukan dokumentasi terkait.
- Menghindari membaca ulang seluruh repository atau dokumentasi apabila informasi yang diperlukan sudah tersedia dan masih valid.
- Menggunakan checkpoint dan handoff untuk mempertahankan progres pekerjaan.
- Menghindari pengulangan analisis, pekerjaan, pengujian, dan pemanggilan tools/API yang hasilnya masih relevan.
- Menggunakan hasil pekerjaan sebelumnya selama masih valid dan dapat diverifikasi.
- Meminimalkan penggunaan token, request, dan kuota layanan AI tanpa mengorbankan ketepatan hasil.
- Mencatat keputusan, perubahan, hasil pengujian, pekerjaan tertunda, dan langkah selanjutnya agar AI lain dapat melanjutkan pekerjaan tanpa memulai dari awal.

Prinsip ini berlaku untuk seluruh tahapan pengembangan dan seluruh AI coding agent yang digunakan. Dokumentasi tetap harus lengkap; efisiensi dicapai melalui pemilihan konteks yang relevan, bukan dengan menghilangkan dokumentasi atau melewatkan verifikasi yang diperlukan.

## 18.11 Release Quality Gates

Rilis tidak boleh dilanjutkan jika terdapat blocker kritis terkait keamanan, kehilangan data, user isolation, BYOK secrets, atau fungsi utama. Status yang belum diuji harus dinyatakan dengan jelas.

# 19. Deployment, Release & Maintenance

## 19.1 Environments

Lingkungan:
- Local Development.
- Development.
- Testing/Staging.
- Production.

Konfigurasi, secrets, dan data tiap environment harus dipisahkan. Data produksi tidak boleh digunakan sembarangan untuk pengujian.

## 19.2 Portability

- Tidak terkunci permanen pada satu hosting provider.
- Konfigurasi menggunakan environment variables atau mekanisme aman.
- Database dan storage memiliki jalur backup/migrasi.
- Backend/provider abstraction mendukung pergantian layanan.
- Deployment documentation tersedia.

Cloudflare dan layanan sejenis merupakan kandidat evaluasi, bukan keputusan final sebelum Technical Architecture dan evaluasi biaya.

## 19.3 Cost Control

Target Rp0 untuk pembangunan dan penggunaan pribadi. Tidak ada layanan berbayar, upgrade, atau resource berbayar tanpa persetujuan eksplisit Owner.

Jika kuota gratis habis, sistem memberi peringatan, menjaga data, dan membatasi layanan terdampak secara aman. Tidak ada auto-billing.

## 19.4 CI/CD

Dukungan bertahap untuk:
- Linting.
- Type checking.
- Automated tests.
- Build verification.
- Dependency/security checks.
- Deployment automation.
- Deployment monitoring.

Build gagal tidak boleh dipublikasikan sebagai rilis berhasil. Production deployment memiliki approval control. Secrets tidak boleh masuk repository atau public artifacts.

## 19.5 Versioning & Release Channels

Setiap rilis memiliki version number, release date/type, features, improvements, bug fixes, security fixes, known issues, dan migration notes bila diperlukan.

Release channels:
1. Private Alpha.
2. Public Beta.
3. Stable Release.

Versi eksperimental harus diberi label. Pengguna tidak dipaksa memakai versi eksperimental.

## 19.6 Updates & Migration

- Version check dan release information.
- Safe application update.
- Database migration.
- Compatibility validation.
- Failure handling.
- Recovery.
- Backup sebelum perubahan berisiko.
- Tidak menghapus data pengguna.
- Perubahan format harus mempertahankan konten yang didukung.

## 19.7 Rollback & Recovery

- Mengembalikan versi aplikasi.
- Menghentikan deployment gagal.
- Memulihkan konfigurasi.
- Memulihkan database dari backup valid.
- Memeriksa integritas setelah recovery.

Rollback aplikasi tidak otomatis berarti rollback database aman. Strategi database harus ditentukan terpisah.

## 19.8 Monitoring & Operations

Monitor:
- Application/API health.
- Database/storage.
- Authentication.
- Synchronization.
- AI provider status.
- Background jobs.
- Error rates.
- Performance.
- Resource usage.
- Security events.
- Backup status.

Status harus aktual. Log mengikuti privacy policy dan tidak merekam API key atau konten privat yang tidak diperlukan.

## 19.9 Maintenance

Prioritas:
1. Security.
2. Data protection/recovery.
3. Bug fixes.
4. Stability/performance.
5. Compatibility.
6. UX.
7. Infrastructure/cost efficiency.
8. AI quality.
9. New features.

## 19.10 Maintenance Mode & Graceful Degradation

- Owner dapat mengaktifkan/menonaktifkan maintenance mode.
- Pengguna mendapat informasi jelas.
- Fitur yang tidak terdampak tetap berjalan jika aman.
- Local data dan unsynced work dipertahankan.
- AI provider down tidak mematikan editor inti.
- Cloud down tidak mematikan local editing.
- External storage down tidak menghilangkan local data.
- Extension failure dapat diisolasi.
- Sync failure mempertahankan perubahan lokal.
- Built-in AI dan BYOK tetap mengikuti switch masing-masing.

## 19.11 Backup & Disaster Recovery

Operasional mencakup backup database, konfigurasi yang diperlukan, file/storage produk, backup verification, recovery testing, dokumentasi, prioritas pemulihan, dan incident handling.

RPO/RTO ditetapkan setelah evaluasi kemampuan infrastruktur dan kebutuhan rilis; tidak ditentukan secara arbitrer.

## 19.12 Operational Documentation

- Deployment Guide.
- Environment Configuration Guide.
- Release Notes.
- Migration Guide.
- Rollback Guide.
- Backup & Recovery Guide.
- Maintenance Guide.
- Infrastructure Documentation.
- Known Issues.
- Security Update History.

# 20. Documentation, User Support & Product Governance

## 20.1 Product Documentation

Dokumentasi resmi mencakup:
- Getting Started.
- User Guide.
- Notepad Guide.
- Code Editor Guide.
- AI Guide.
- BYOK Guide.
- Storage Guide.
- Account & Security.
- Collaboration Guide.
- Extension Guide.
- Troubleshooting.
- Release Notes.
- Privacy & Terms.

Dokumentasi UI tersedia dalam Bahasa Indonesia dan Inggris. Dokumentasi harus sesuai versi aplikasi dan tidak boleh menyatakan fitur yang belum tersedia seolah-olah sudah tersedia.

## 20.2 In-App Help & Learning

- Contextual Help.
- Tooltips.
- Feature Introduction.
- Interactive Tutorials.
- Keyboard Shortcut Reference.
- Command Palette Guide.
- First-Time User Guidance.
- Help Center Access.
- Troubleshooting Suggestions.

Tutorial dapat dilewati dan dibuka kembali. Bantuan tidak boleh menghalangi pekerjaan utama.

## 20.3 Help Center

Kategori:
- Getting Started.
- Notepad.
- Code Editor.
- AI Assistant/Editor/Agent.
- AI Provider & BYOK.
- Storage & Synchronization.
- Account & Security.
- Collaboration.
- Extensions & Integrations.
- Troubleshooting.
- FAQ.
- Known Issues.

MVP menyediakan dokumentasi dasar dan FAQ. Searchable Help Center lengkap merupakan pengembangan lanjutan.

## 20.4 User Feedback

Jenis:
- Bug Report.
- Feature Request.
- Improvement Suggestion.
- Usability Feedback.
- Performance Feedback.
- Security Report.
- General Feedback.

Informasi dapat mencakup judul, kategori, deskripsi, reproduction steps, expected/actual result, versi aplikasi, browser/platform, serta lampiran opsional.

Pengiriman dilakukan secara sadar. Sistem tidak boleh otomatis mengirim seluruh isi dokumen/kode pribadi. Secrets harus dilindungi. Pengguna harus dapat memeriksa data diagnostik yang akan dikirim bila relevan.

## 20.5 Issue Management

Status:
- Submitted.
- Under Review.
- Confirmed.
- In Progress.
- Fixed.
- Released.
- Rejected.
- Duplicate.
- Cannot Reproduce.

Bug security dan data loss mendapat prioritas tertinggi. Perbaikan diverifikasi sebelum dinyatakan selesai dan dapat dikaitkan dengan versi rilis.

## 20.6 Feature Requests & Roadmap

Status:
- Proposed.
- Under Review.
- Planned.
- In Development.
- Released.
- Declined.
- Deferred.

Usulan dievaluasi berdasarkan Product Vision, dampak teknis, keamanan, privasi, biaya, dan manfaat. Permintaan pengguna tidak otomatis menjadi kewajiban implementasi.

## 20.7 Community & Contributors

Area kontribusi:
- Bug reports.
- Feature suggestions.
- Documentation.
- Translations.
- Themes.
- Extensions.
- Templates.
- Tutorials.
- Code contributions.
- Testing/feedback.

Kontribusi sukarela. Code contributions melalui review. Lisensi dan hak kontribusi harus transparan. Kontributor tidak otomatis memperoleh akses ke data pengguna atau sistem internal.

## 20.8 Product Governance

Sumber acuan:
- Product Vision & Strategy: arah produk.
- PRD: kebutuhan produk.
- Technical Architecture: keputusan teknis.
- UI/UX Specification: desain dan perilaku antarmuka.
- Development Documentation: kondisi implementasi aktual.
- QA Documentation: bukti pengujian dan kesiapan fitur.

Perubahan keputusan yang telah disetujui harus mengidentifikasi bagian, alasan, dampak, risiko teknis/biaya/keamanan/privasi, alternatif, persetujuan, dan pembaruan dokumentasi.

AI coding agent tidak boleh mengubah keputusan produk atau arsitektur yang disetujui secara sepihak.

## 20.9 AI-Generated Documentation

AI boleh membantu dokumentasi, tetapi konten harus diverifikasi terhadap kode, konfigurasi, dan test aktual. AI tidak boleh mengarang fitur, API, hasil pengujian, deployment, atau recovery. Informasi yang belum diverifikasi harus diberi status yang jelas.

Dokumentasi proyek harus mendukung checkpoint dan handoff agar pekerjaan dapat dilanjutkan oleh agent/pengembang lain.

## 20.10 User Support

MVP:
- Self-service documentation.
- FAQ.
- Troubleshooting.
- Bug/security/general reporting.

Dukungan dapat dimulai secara sederhana oleh Owner dan dikembangkan seiring pertumbuhan komunitas. Pengguna tidak boleh diminta membagikan password atau API key.

## 20.11 Transparency & Trust

Sediakan informasi yang relevan mengenai:
- Service status.
- Release history.
- Known issues.
- Gangguan signifikan.
- Perubahan fitur.
- Built-in AI status.
- Global BYOK status.
- Storage/sync policy.
- Privacy policy.
- Donation target dan penggunaan dana.

Tidak boleh mengklaim fitur tersedia sebelum tersedia, menyembunyikan gangguan signifikan, atau membuat klaim keamanan absolut.

# 21. Release Strategy & Product Readiness

## 21.1 Release Phases

1. **Foundation:** fondasi aplikasi, workspace, akun, storage dasar, keamanan awal.
2. **Core Editor:** Notepad dan Code Editor inti.
3. **AI Integration:** Assistant, Editor, Agent serta Built-in AI/BYOK sesuai kesiapan.
4. **Advanced Development:** Terminal, Debugger, Git, Extensions, dan fitur lanjutan.
5. **Professional Readiness:** stabilitas, security, recovery, accessibility, monitoring, dokumentasi, dan kesiapan publik.

Urutan implementasi rinci dapat disesuaikan melalui Technical Architecture dan Development Planning tanpa mengubah kebutuhan produk yang disetujui.

## 21.2 Release Readiness

Sebelum public release, evaluasi:
- Hosting dan biaya.
- Storage dan bandwidth.
- Database.
- Built-in AI costs jika diaktifkan.
- Execution costs.
- Security dan user isolation.
- Backup/disaster recovery.
- Monitoring.
- User support.
- Admin Dashboard.
- Donation transparency.
- Terms/privacy dan kepatuhan yang relevan.

Tidak ada layanan berbayar yang diaktifkan tanpa persetujuan Owner.

# 22. Technical Decisions Deferred to Technical Architecture

Hal berikut belum dikunci oleh PRD dan harus diputuskan pada tahap Technical Architecture berdasarkan evaluasi:

- Frontend framework dan build tooling.
- Backend/API architecture.
- Database dan data model.
- Authentication implementation.
- Editor engine dan extensions framework.
- Local database/cache technology.
- Cloud hosting dan deployment provider.
- Built-in cloud storage.
- External storage provider integrations.
- AI provider adapters dan model compatibility.
- Agent orchestration dan tool runtime.
- Terminal/debugger sandbox.
- Git implementation.
- Collaboration/synchronization protocol.
- CI/CD.
- Monitoring/logging.
- Backup/recovery implementation.
- Encryption/key management details.

Keputusan teknis harus menghormati Product Vision, PRD, biaya, privasi, keamanan, portabilitas, dan persetujuan Owner.

# 23. Development Workflow & Project Continuity

## 23.1 Development Approach

Pengembangan dilakukan secara bertahap:
1. Plan.
2. Implement.
3. Test.
4. Review.
5. Fix.
6. Document.
7. Checkpoint.
8. Approval sebelum fase besar berikutnya.

Tidak menganggap fitur selesai hanya karena kode telah dihasilkan.

## 23.2 AI Development Roles

AI development workflow dapat menggunakan peran:
- Product Architect.
- Senior Software Engineer.
- Frontend/UIUX Engineer.
- Backend/Database Engineer.
- AI Integration Engineer.
- Security Engineer.
- QA/Testing Engineer.
- Code Reviewer.
- Development Handoff.

Development AI credentials dan biaya harus terpisah dari Product AI credentials dan biaya.

## 23.3 Project Checkpoint Documents

Dokumen proyek yang dipelihara:
- PROJECT_STATE.md
- ARCHITECTURE.md
- IMPLEMENTATION_STATUS.md
- TASK_LOG.md
- KNOWN_ISSUES.md
- NEXT_TASK.md
- CHANGELOG.md

Git menjadi source of truth untuk kode. Dokumen Markdown menjadi sumber keputusan, status, dan progres proyek.

## 23.4 Handoff

Agent/pengembang yang melanjutkan pekerjaan harus:
- Membaca dokumen checkpoint.
- Memeriksa repository aktual.
- Mencocokkan kode dan dokumentasi.
- Mengidentifikasi tugas yang belum selesai.
- Tidak mengulang pekerjaan yang sudah diverifikasi.
- Memperbarui status dan checkpoint.

## 23.5 Change Control

AI tidak boleh mengubah arsitektur atau keputusan besar tanpa persetujuan. Fitur baru yang belum disetujui masuk backlog. Dokumentasi AI harus sesuai kode dan test aktual.

# 24. Consolidated Acceptance & Governance Principles

Produk dan setiap rilis harus memenuhi prinsip berikut:

1. Fungsi inti Notepad dan Code Editor dapat digunakan tanpa AI.
2. Notepad menyediakan Rich Text, Markdown, dan Plain Text.
3. Code Editor menyediakan kemampuan IDE sesuai dukungan tooling/runtime yang nyata.
4. AI Assistant, AI Editor, dan AI Agent memiliki batas kewenangan yang jelas.
5. Built-in AI dan BYOK terpisah secara teknis dan operasional.
6. BYOK bersifat per pengguna; API key tidak dibagikan dan tidak dapat diakses Owner/Admin.
7. Global BYOK OFF tidak mengaktifkan Built-in AI dan tidak menghapus konfigurasi pengguna.
8. Tidak ada paid fallback atau layanan berbayar otomatis.
9. Target pembangunan dan penggunaan pribadi adalah Rp0.
10. External Cloud Storage tersedia bagi semua pengguna tanpa tier restriction, sesuai kemampuan provider.
11. Local-first/offline editing mempertahankan pekerjaan pengguna.
12. Tidak ada silent overwrite atau silent data deletion.
13. Security dan privacy ditegakkan secara teknis.
14. Collaboration mengikuti permission dan tidak membagikan BYOK credentials.
15. Admin Dashboard terpisah dari User Workspace dan User Settings.
16. Owner/Admin tidak memiliki akses otomatis ke konten privat atau API keys pengguna.
17. Fitur yang gagal atau belum tersedia tidak boleh disimulasikan sebagai berhasil.
18. QA harus memiliki bukti pengujian.
19. Deployment dan maintenance tidak boleh mengaktifkan biaya tanpa persetujuan Owner.
20. Dokumentasi harus sesuai implementasi aktual.
21. Perubahan besar pada produk memerlukan proses governance dan persetujuan.
22. Data pengguna harus dapat diekspor dan tidak dikunci pada satu provider.

# 25. Document Approval & Revision History

**Document:** Product Requirements Document  
**Current version:** PRD Final v1.2
**Source of truth:** Product Vision & Strategy — Final 1.3 (Approved)  
**Approval date for original component sections:** 18 December 2026  
**Approval of v1.1 targeted additions:** 18 December 2026
**Approval of v1.2 targeted clarification:** 18 December 2026  
**Component sections:** 18 sections approved individually.

## 25.1 Revision History

| Version | Status | Changes |
|---|---|---|
| v1.0 | Baseline approved | Konsolidasi 18 bagian PRD yang telah disetujui. Dipertahankan sebagai riwayat dan baseline. |
| v1.1 | Targeted revision approved | Menambahkan AI Model Benchmark & Qualification (9.5.1), prioritas API/model gratis untuk konteks pengembangan, serta Context-Efficient, Request-Efficient, Token-Efficient Development (18.10.1). |
| v1.2 | Targeted clarification approved | Memperjelas 9.5.2: preferensi biaya dan pilihan provider/model Product AI dikendalikan pengguna; Free-First untuk Development AI tidak menjadi kewajiban global bagi Product AI. Tidak mengubah kebijakan lain. |

## 25.2 Original Component Approval Record

| Part | Section | Approval status |
|---:|---|---|
| 1 | Overview & Product Scope | Approved |
| 2 | User Roles & Permission | Approved |
| 3 | Workspace & Navigation | Approved |
| 4 | Professional Notepad Requirements | Approved |
| 5 | Professional Code Editor Requirements | Approved |
| 6 | AI Capabilities | Approved |
| 7 | AI Provider & BYOK Requirements | Approved |
| 8 | Storage, Cloud & Synchronization Requirements | Approved |
| 9 | Account, Authentication & Onboarding Requirements | Approved |
| 10 | Security, Privacy & Data Protection Requirements | Approved |
| 11 | Global Features & Productivity Requirements | Approved |
| 12 | Collaboration & Sharing Requirements | Approved |
| 13 | Extensions, Plugins & Ecosystem Requirements | Approved |
| 14 | Admin Dashboard & System Management Requirements | Approved |
| 15 | Performance, Reliability & Scalability Requirements | Approved |
| 16 | Quality Assurance, Testing & Acceptance Requirements | Approved |
| 17 | Deployment, Release & Maintenance Requirements | Approved |
| 18 | Documentation, User Support & Product Governance Requirements | Approved |

**Catatan status dokumen:** Naskah ini merupakan konsolidasi terstruktur berdasarkan keputusan, persyaratan, dan ringkasan rinci dari 18 bagian yang telah disetujui. Redaksi disusun kembali untuk membentuk satu dokumen utuh; dokumen ini bukan reproduksi verbatim setiap pesan/draf terdahulu. Detail implementasi teknis yang belum diputuskan tetap menjadi pekerjaan tahap Technical Architecture.

---

**Akhir PRD Final v1.2**
