ARSITEKTUR TEKNIS (TECHNICAL ARCHITECTURE)

1. Arsitektur Sistem dan Prinsip Teknis

1.1 Tujuan

Arsitektur harus mendukung satu workspace terpadu untuk Notepad profesional, Code Editor profesional, dan AI Workspace; penggunaan desktop, tablet, dan smartphone; penyimpanan lokal dan cloud; integrasi provider eksternal; serta pengembangan bertahap tanpa mengunci produk pada vendor tertentu.

1.2 Bentuk Arsitektur

Gunakan Modular Monolith dengan Service Abstraction dan Adapter Architecture sebagai bentuk awal.

Aplikasi memiliki satu codebase dan deployment utama yang dibagi menjadi modul-modul dengan batas tanggung jawab dan kontrak yang jelas. Modul yang kelak membutuhkan skala, isolasi, atau siklus rilis berbeda dapat dipisahkan menjadi layanan tersendiri.

Microservices tidak digunakan sejak awal karena menambah kompleksitas deployment, observability, komunikasi jaringan, dan biaya operasional yang belum diperlukan.

1.3 Lapisan Sistem

1. Client Application: UI, editor, workspace, PWA, local state, dan interaksi pengguna.
2. Application Core: aturan bisnis, document/project services, pemeriksaan permission, orchestration, dan use cases.
3. Backend/API: autentikasi, sinkronisasi, metadata cloud, administrasi, integrasi yang membutuhkan server, dan proses latar belakang.
4. Data Layer: IndexedDB di perangkat, database cloud, object storage, backup, dan adapter penyimpanan.
5. Provider/Integration Layer: AI provider, external cloud storage, Git providers, OAuth, dan layanan pihak ketiga.
6. Execution Layer: terminal, language runtime, debugger, dan sandbox yang terisolasi.
7. Admin Control Plane: pengaturan operasional dan kebijakan global, terpisah dari User Workspace.

1.4 Prinsip Wajib

* Local-First: perubahan dokumen disimpan secara lokal terlebih dahulu; cloud bukan satu-satunya tempat penyimpanan.
* Modular: setiap domain memiliki tanggung jawab, public interface, dan pengujian sendiri.
* Portable: akses database, storage, AI, autentikasi, Git, dan runtime dilakukan melalui adapter.
* Secure by Default dan Least Privilege.
* Tidak boleh ada kehilangan data secara diam-diam atau overwrite konflik tanpa kebijakan yang jelas.
* Tidak boleh ada penggunaan layanan berbayar, upgrade, atau tagihan otomatis tanpa persetujuan Owner.
* Built-in AI dan BYOK merupakan dua sistem terpisah.
* Development AI yang digunakan untuk membangun produk berada di luar sistem AI produk.
* Eksekusi kode pengguna tidak dijalankan pada proses utama aplikasi atau server API umum.
* Admin tidak memperoleh akses bebas ke dokumen privat atau API key BYOK pengguna.

1.5 Komunikasi Antarmodul

Gunakan interface/type contracts, application services, event contracts untuk kejadian lintas modul, dan dependency injection pada komponen yang perlu diganti.

Hindari impor langsung ke implementasi internal modul lain. Event harus memiliki versi atau strategi kompatibilitas.

1.6 Degradasi Terkendali

Jika cloud, AI provider, external storage, atau runtime tidak tersedia, fitur yang tidak bergantung padanya tetap berjalan.

Sistem harus mempertahankan data lokal, menampilkan status yang akurat, menyimpan antrean pekerjaan yang aman, dan tidak berpindah ke layanan berbayar secara diam-diam.

⸻

2. Pemilihan Teknologi dan Framework

2.1 Stack Teknologi Baseline

Area	Rekomendasi
Bahasa utama	TypeScript
Frontend	React + Vite
Styling	Tailwind CSS
UI primitives	Radix UI dan komponen produk
Icons	Lucide
Routing	TanStack Router
Server state	TanStack Query
UI/client state	Zustand
Rich Text	Tiptap / ProseMirror
Markdown dan Code Editor	CodeMirror 6
Local database	IndexedDB + Dexie.js
Backend runtime	Node.js + TypeScript
Backend framework	Fastify
Cloud relational database	PostgreSQL
Database access	Drizzle ORM
Validation	Zod
Testing	Vitest, React Testing Library, Playwright
Monorepo	pnpm Workspaces + Turborepo
PWA	Web App Manifest + Service Worker
Observability	Adapter untuk structured logs, metrics, dan error reporting

2.2 Alasan Pemilihan

Stack ini menyediakan ekosistem web yang matang, dapat digunakan lintas frontend/backend, mendukung aplikasi interaktif dan PWA, serta memiliki opsi open-source dan self-hosting.

Pilihan ini merupakan baseline teknis, bukan jaminan bahwa setiap hosting atau layanan pendukung gratis tanpa batas.

2.3 Teknologi Editor

Tiptap/ProseMirror menjadi fondasi Rich Text karena model dokumen dan extension-nya.

CodeMirror 6 digunakan untuk Markdown editing dan Code Editor karena modular dan dapat dikustomisasi.

CodeMirror tidak dengan sendirinya menyediakan IDE lengkap. LSP, debugger, runtime, formatter, dan tooling bahasa harus diintegrasikan secara terpisah.

2.4 Backend dan Database

Fastify menangani API dan layanan backend. PostgreSQL menjadi database relasional cloud. Drizzle digunakan sebagai lapisan akses database dan Zod untuk validasi input/kontrak.

IndexedDB tetap menjadi penyimpanan utama pekerjaan lokal.

2.5 Teknologi yang Tetap Melalui Evaluasi

Pilihan hosting, authentication provider, object storage, realtime transport, LSP servers, debugger adapters, terminal runtime, AI providers, dan external cloud providers ditetapkan setelah proof-of-concept, evaluasi keamanan, kompatibilitas, ketentuan layanan, kuota, dan biaya terbaru.

2.6 Kebijakan Versi dan Dependensi

* Kunci versi dependensi melalui lockfile.
* Gunakan versi stabil yang kompatibel; hindari upgrade mayor otomatis.
* Catat lisensi, status pemeliharaan, kerentanan, dan dependensi transitif.
* Hindari paket yang tidak terpelihara atau tidak jelas asalnya.
* Jalankan dependency audit dan pembaruan secara terkontrol.
* Sediakan pengganti untuk komponen penting yang berisiko menyebabkan vendor lock-in.

⸻

3. Arsitektur Frontend

3.1 Lingkungan Aplikasi

Frontend memiliki tiga lingkungan yang terpisah:

1. User Workspace: Home, Notepad, Code Editor, Projects, Files, AI Workspace, Terminal, Git, dan fitur kerja.
2. User Settings: profil, preferensi, provider AI pribadi, BYOK, storage connections, keamanan, dan integrasi.
3. Admin Dashboard: kontrol Owner/admin yang telah mendapat otorisasi. Lingkungan ini bukan bagian dari workspace pengguna biasa.

Pemisahan UI tidak menggantikan pemeriksaan izin di backend.

3.2 Struktur Modul Fitur

Setiap fitur memiliki UI, hooks, services, types, dan tests sendiri jika relevan. Shared components hanya menampung komponen generik yang benar-benar digunakan lintas fitur.

Hindari menjadikan shared folder sebagai tempat penampungan seluruh logika bisnis.

Struktur awal:

apps/
  web/
    src/
      app/                 # bootstrap, router, providers, layouts
      components/          # UI primitives dan shared components
      features/
        home/
        notepad/
          rich-text/
          markdown/
          plain-text/
        code-editor/
          editor/
          languages/
          completion/
          diagnostics/
          navigation/
        projects/
        explorer/
        terminal/
        debugger/
        git/
        extensions/
        ai-workspace/
        collaboration/
        settings/
        admin/
      services/
      stores/
      hooks/
      workers/
      styles/
      types/
      utils/
      config/

3.3 Pengelolaan State

* Zustand: state UI lintas komponen seperti panel, tab layout, dan preferensi sesi.
* TanStack Query: server state, cache API, invalidation, dan request lifecycle.
* Editor engine: cursor, selection, document transaction, undo/redo, dan state editing internal.
* IndexedDB/Dexie: persistent local data, draft, cache yang diperlukan, dan sync queue.
* Jangan menyalin isi dokumen besar ke global state tanpa kebutuhan.

3.4 Routing dan Akses

Gunakan route terstruktur untuk workspace, settings, dan admin.

Route guard di frontend hanya untuk UX; semua operasi sensitif tetap diverifikasi oleh backend.

Deep links harus memeriksa apakah dokumen/proyek masih dapat diakses oleh akun tersebut.

3.5 Design System

Sediakan token terpusat untuk warna, typography, spacing, border, radius, elevation, focus, motion, dan breakpoint.

Mendukung Dark, Light, dan System Theme.

Komponen dasar meliputi button, input, dialog, menu, tabs, tooltip, toast, sidebar, panel, command palette, status indicator, dan resizable panels.

3.6 Responsivitas dan PWA

Desktop mendukung multi-panel, tab, split view, explorer, terminal, dan keyboard shortcuts.

Mobile memiliki navigasi, panel, bottom sheet, touch targets, dan keyboard accessory bar yang dirancang khusus.

PWA menggunakan manifest, service worker, app-shell caching, dan IndexedDB. Kemampuan browser yang tidak seragam harus memiliki fallback.

3.7 Kinerja dan Pemulihan

Gunakan lazy loading, route-level code splitting, dynamic imports, virtualized lists, debounced search/autosave, Web Workers untuk pekerjaan yang sesuai, serta pembatasan resource.

Error boundary dan recovery flow harus mencegah crash satu fitur menjatuhkan seluruh workspace.

⸻

4. Arsitektur Backend dan API

4.1 Tanggung Jawab Backend

Backend menangani akun, sesi, authorization, metadata dokumen/proyek cloud, sinkronisasi, konfigurasi pengguna, integrasi server-side, administrasi, audit, dan pekerjaan latar belakang.

Backend tidak menjadi prasyarat untuk membuka dan mengedit dokumen lokal.

4.2 Modul Backend

* Identity & Access.
* User Profile & Preferences.
* Document Metadata and Cloud Persistence.
* Project and File Metadata.
* Sync Coordination.
* AI Control and Provider Gateway.
* External Integration Registry.
* Admin Control Plane.
* Audit and Security Events.
* Notification/Background Jobs.
* Backup and Recovery Coordination.

4.3 Gaya API

Gunakan REST/JSON berversi sebagai baseline untuk operasi umum.

Gunakan streaming HTTP/SSE atau WebSocket hanya ketika kebutuhan interaktif/realtime membenarkannya.

API memiliki kontrak OpenAPI yang dihasilkan atau dipelihara secara konsisten dengan implementasi. Validasi request dan response menggunakan schema.

4.4 Aturan API

* Setiap endpoint memeriksa identitas, izin, ownership, dan batas resource.
* Gunakan pagination untuk koleksi.
* Gunakan idempotency key untuk operasi yang berpotensi diulang.
* Gunakan optimistic concurrency/version token untuk update.
* Error menggunakan format konsisten dengan kode, pesan aman, dan correlation ID.
* Jangan mengembalikan stack trace, secret, atau detail internal ke client.
* Terapkan rate limit berdasarkan endpoint, akun, dan risiko.
* API admin dipisahkan secara logis dan dilindungi role/policy.

4.5 Background Jobs

Gunakan job queue hanya untuk tugas yang memang membutuhkan proses asinkron, misalnya backup, notifikasi, indexing, atau sinkronisasi terjadwal.

Job harus idempotent, dapat di-retry secara terbatas, memiliki dead-letter/error state, dan tidak boleh menghapus data ketika gagal.

4.6 Portabilitas

Backend mengakses database, object storage, email, AI, dan integrasi melalui interface.

Implementasi provider berada pada adapter. Domain logic tidak boleh bergantung langsung pada SDK vendor.

⸻

5. Database dan Pemodelan Data

5.1 Prinsip

Gunakan PostgreSQL untuk data cloud relasional dan IndexedDB untuk data lokal.

Pisahkan data akun, metadata, konten dokumen, konfigurasi, audit, dan secret. Tentukan ownership dan retention untuk setiap entitas.

5.2 Entitas Inti

* users / identity mapping
* user_profiles
* user_preferences
* workspaces
* documents
* document_versions
* projects
* project_files (metadata untuk file cloud yang dikelola aplikasi)
* favorites
* recent_items
* storage_connections
* ai_provider_configs
* ai_usage_records
* feature_settings
* collaboration_memberships (ketika kolaborasi diaktifkan)
* audit_events
* sync_metadata
* backup_metadata

Nama dan kolom final ditentukan melalui schema migration.

Jangan menyimpan isi file besar sebagai satu-satunya bentuk pada tabel metadata jika object storage lebih sesuai.

5.3 Identitas dan Ownership

Setiap data privat memiliki owner/account ID dan, bila perlu, workspace ID.

Foreign key, unique constraints, indexes, dan row-level security (jika didukung deployment) digunakan untuk memperkuat isolasi.

Semua operasi tetap melakukan authorization di application layer; RLS bukan satu-satunya kontrol.

5.4 Dokumen dan Versi

Dokumen memiliki stable ID, title/name, format/language, content reference atau content payload, created/updated timestamps, version/revision, owner, dan metadata.

Versi disimpan sesuai kebijakan retensi. Perubahan penting harus dapat dipulihkan.

5.5 Migrasi

Semua perubahan schema melalui migration berversi.

Migration harus dapat diuji pada database kosong dan database berisi data.

Sediakan backup sebelum migration berisiko dan prosedur rollback/forward-fix.

5.6 Data Lokal

IndexedDB menyimpan dokumen offline, metadata yang dibutuhkan, draft, antrean operasi, dan cache.

Cache dapat dibersihkan dengan kebijakan aman; data pengguna yang belum tersinkron tidak boleh diperlakukan sebagai cache yang boleh dihapus.

5.7 Privasi dan Retensi

Simpan data seminimal mungkin.

Tentukan masa retensi audit, usage, versi, dan log.

Penghapusan akun harus memiliki alur yang menjelaskan data cloud, koneksi eksternal, backup, dan masa retensi legal/teknis.

⸻

6. Arsitektur Autentikasi dan Otorisasi

6.1 Authentication

Sediakan guest/local mode tanpa akun untuk penggunaan lokal.

Akun cloud menggunakan mekanisme autentikasi yang mendukung email/password dan OAuth provider yang dipilih setelah evaluasi.

Verifikasi email, reset password, session expiry, revocation, dan proteksi brute force harus tersedia.

6.2 Authorization

Gunakan role dan policy berbasis resource:

* Guest: hanya data lokal dan fitur yang memang tersedia tanpa akun.
* User: resource milik sendiri dan resource yang dibagikan secara sah.
* Admin: izin operasional yang eksplisit dan terbatas.
* Owner: kontrol tertinggi atas konfigurasi layanan, tetap tanpa akses ke private BYOK keys atau isi dokumen privat secara default.

6.3 Pemeriksaan Akses

Periksa izin pada setiap operasi backend, bukan hanya menu atau route.

Terapkan ownership checks, membership checks, least privilege, dan deny-by-default.

6.4 Keamanan Sesi

Gunakan cookie aman HttpOnly, Secure, dan SameSite bila arsitektur web mengizinkan.

Hindari menyimpan bearer token jangka panjang di localStorage.

Terapkan CSRF protection sesuai mekanisme autentikasi, rotasi/revokasi sesi, dan re-authentication untuk tindakan sensitif.

6.5 Siklus Hidup Akun

Dukung onboarding, guest-to-account migration, logout, perangkat/sesi aktif, pemulihan akun, penutupan akun, serta ekspor data.

Migrasi guest harus mendeteksi konflik ID dan tidak menimpa data cloud tanpa konfirmasi.

⸻

7. Storage, Local-First, dan Sinkronisasi

7.1 Model Penyimpanan

Tiga kategori penyimpanan:

1. Local Storage pada perangkat.
2. Built-in Cloud Storage yang disediakan aplikasi jika tersedia.
3. External Cloud Storage milik/yang dipilih pengguna.

Ketiganya memiliki status, adapter, dan aturan akses masing-masing.

External storage tidak menggantikan backend aplikasi.

7.2 Alur Local-First

1. Pengguna mengedit.
2. Perubahan ditulis ke local database.
3. UI menampilkan status penyimpanan lokal.
4. Sync engine mencatat operasi yang perlu dikirim.
5. Ketika online, operasi dikirim dengan ID unik dan base version.
6. Server memvalidasi ownership dan concurrency.
7. Client menerima acknowledgement dan memperbarui sync state.

7.3 Sync Queue

Setiap operasi memiliki operation ID, entity ID, operation type, payload/reference, base version, created time, dan status.

Operasi harus idempotent agar retry tidak menggandakan perubahan.

Queue tidak boleh menghapus satu-satunya salinan data lokal sebelum acknowledgement yang sah.

7.4 Konflik

Gunakan optimistic concurrency dan versioning sebagai baseline.

Jika dua perangkat mengubah versi yang sama, jangan melakukan last-write-wins secara diam-diam.

Tampilkan conflict resolution dengan pilihan membandingkan, mempertahankan salinan, atau menggabungkan jika format memungkinkan.

Strategi CRDT dapat dievaluasi khusus untuk kolaborasi realtime, bukan diterapkan tanpa kebutuhan.

7.5 Status Sinkronisasi

Sync engine dan seluruh adapter penyimpanan harus menggunakan status kanonis:

* Saved Locally.
* Saving.
* Pending Sync.
* Syncing.
* Synced.
* Sync Error.
* Conflict Detected.

Definisi status:

* Saved Locally: perubahan telah berhasil ditulis ke local database.
* Saving: operasi penyimpanan lokal sedang berlangsung.
* Pending Sync: operasi telah masuk ke sync queue dan menunggu diproses.
* Syncing: operasi sedang dikirim atau diterima oleh tujuan penyimpanan.
* Synced: operasi telah memperoleh acknowledgement yang sah dari tujuan sinkronisasi.
* Sync Error: operasi gagal disinkronkan dan tetap harus dipertahankan untuk penanganan atau retry.
* Conflict Detected: ditemukan ketidaksesuaian versi atau perubahan yang membutuhkan resolusi.

Offline merupakan kondisi konektivitas yang terpisah dari status penyimpanan dan sinkronisasi.

Status harus berasal dari kondisi nyata dan hasil operasi aktual, bukan animasi, asumsi, atau simulasi.

Perubahan lokal tidak boleh dianggap Synced sebelum memperoleh acknowledgement yang sah.

Kegagalan sinkronisasi, retry, dan conflict resolution tidak boleh menghilangkan satu-satunya salinan data pengguna.

7.6 External Storage

External Cloud Storage wajib MVP untuk Google Drive, Microsoft OneDrive, Dropbox, dan Nextcloud. Implementasikan adapter terpisah dan verifikasi setiap provider secara independen melalui live integration tests.

Dua mode wajib tersedia untuk setiap provider sesuai batas API:
A. Encrypted Workspace Storage: client mengenkripsi konten workspace sebelum upload; provider menerima ciphertext untuk konten tersebut; kunci konten tidak disimpan plaintext pada server/provider.
B. General External File Access: akses file umum melalui OAuth/API provider. File umum dapat plaintext di provider kecuali pengguna secara eksplisit memilih workflow enkripsi.

Kedua mode harus dibedakan pada domain model, API, permission, UX, status, dan test cases. Jangan menyamakan E2EE produk dengan perlindungan seluruh external drive. Provider tetap mengelola keamanan infrastruktur dan akun mereka sendiri.

Gunakan OAuth scopes minimum, token storage yang aman, refresh/expiry/revocation handling, adapter capability discovery, rate-limit/backoff yang patuh, dan operasi idempotent jika provider mendukungnya. Browse/open/edit/save-back/move hanya boleh ditawarkan jika capability API aktual mendukungnya. Provider failure tidak boleh menghapus perubahan lokal. Dokumentasikan metadata yang terlihat provider, API limits, file-size/format limits, sync semantics, unsupported operations, dan konflik. Tidak ada klaim provider teruji tanpa bukti live test.

7.7 Kuota dan Pemulihan

Ketika cloud quota penuh, pertahankan data lokal, beri peringatan, hentikan sync cloud secara terkendali, dan tawarkan ekspor atau storage eksternal.

Tidak ada auto-upgrade atau penghapusan otomatis.

Backup/restore harus diuji secara berkala.

⸻

8. Arsitektur Notepad dan Editor Rich Text/Markdown

8.1 Struktur

Notepad menyediakan tiga mode: Rich Text, Markdown, dan Plain Text.

Masing-masing menggunakan engine sesuai kebutuhan, tetapi berbagi Document Service, local persistence, versioning, search, export, recovery, dan sync.

8.2 Rich Text

Gunakan Tiptap/ProseMirror dengan schema dokumen yang eksplisit.

Extension meliputi heading, paragraph, bold, italic, underline, strike, text/highlight color, lists, checklist, blockquote, divider, alignment, indentation, table, link, dan fitur lain yang disetujui PRD.

Validasi paste/import agar konten tidak membawa script atau markup berbahaya.

8.3 Markdown

Gunakan CodeMirror 6 untuk editing, dengan CommonMark dan GFM sebagai baseline.

Sediakan Editor, Preview, dan Split View.

Renderer harus melakukan sanitasi HTML dan mencegah XSS. Perilaku parsing/export harus konsisten dan diuji.

8.4 Plain Text

Gunakan editor teks yang efisien dengan line numbers, word wrap, tab size, indentation, find/replace, encoding/line ending awareness, dan Unicode preservation.

Jangan memaksakan rich document model pada plain text.

8.5 Dokumen dan Autosave

Document Service mengelola stable document ID, dirty state, autosave debounce, immediate local persistence yang aman, recovery snapshot, dan version metadata.

Autosave tidak boleh menunggu request cloud.

8.6 Import/Export

Gunakan parser per format dan validasi file size/type.

Export mendukung format yang ditetapkan PRD.

Berikan peringatan jika konversi menyebabkan format atau struktur hilang.

ZIP/backup harus mencegah path traversal dan arsip berbahaya.

8.7 Version History dan Recovery

Simpan snapshot/versi sesuai kebijakan retensi.

Sediakan preview/restore dengan konfirmasi.

Restore membuat versi baru atau checkpoint agar tindakan dapat dibatalkan.

⸻

9. Arsitektur Code Editor dan IDE

9.1 Editor Core

CodeMirror 6 menjadi editing engine.

Editor core bertanggung jawab atas text buffer, selections, transactions, history, syntax highlighting, folding, search, bracket matching, multiple cursors, dan extension hooks.

9.2 Language Services

Pisahkan language detection, parser/highlighting, formatter, linter, completion, hover, diagnostics, symbol index, dan navigation.

Gunakan Language Server Protocol (LSP) ketika server bahasa tersedia dan sesuai.

Fallback lokal harus tetap tersedia untuk fitur dasar.

9.3 IntelliSense

Completion, signature help, hover docs, type information, imports, references, rename, go-to-definition, dan diagnostics bergantung pada language server atau tooling bahasa.

UI tidak boleh menampilkan kemampuan yang belum benar-benar terhubung.

9.4 Project Explorer

Project service mengelola file tree, tabs, open state, favorites, recent items, file search, context menus, unsaved changes, dan file operations.

Operasi move/rename/delete harus aman dan dapat dipulihkan bila memungkinkan.

9.5 Diagnostics

Problems panel menampilkan source, severity, location, message, dan quick fix bila disediakan tool.

Diagnostics harus dapat dinavigasi kembali ke file dan posisi sumber.

9.6 Extension System

Extension memiliki manifest, versi, capability permissions, compatibility declaration, dan lifecycle.

Extension pihak ketiga tidak boleh memperoleh akses penuh secara default.

Marketplace dan approval flow mengikuti kebijakan keamanan.

9.7 Mobile

Mobile mendukung editing inti, tabs, search, language highlighting, dan navigasi yang layak.

Fitur IDE berat dapat dibatasi berdasarkan kemampuan runtime perangkat, tetapi keterbatasan harus dijelaskan dan pekerjaan tetap tersimpan.

⸻

10. Arsitektur AI: Assistant, Editor, dan Agent

10.1 Tiga Mode

* Assistant: percakapan, tanya jawab, penjelasan, dan bantuan umum.
* AI Editor: membantu menulis, memperbaiki, menjelaskan, atau mengubah dokumen/kode.
* AI Agent: menjalankan rangkaian langkah menggunakan tools yang diizinkan.

10.2 AI Orchestration

Gunakan AI Orchestrator untuk memvalidasi request, menentukan capability, menerapkan policy, memilih jalur Built-in AI atau BYOK sesuai pilihan eksplisit pengguna, mengelola konteks, menjalankan tool yang diizinkan, dan mengembalikan hasil.

Orchestrator tidak boleh menyatukan kredensial atau usage ledger kedua sistem.

10.3 Context Management

Konteks dikirim berdasarkan kebutuhan dan izin: dokumen terpilih, potongan kode, file yang disetujui, project context, dan instruksi pengguna.

Terapkan batas ukuran, redaction, dan preview konteks untuk tindakan sensitif.

Jangan mengirim seluruh workspace secara otomatis.

10.4 Human Control

* AI tidak melakukan perubahan diam-diam.
* Tampilkan diff/proposal sebelum menerapkan perubahan.
* Minta persetujuan sebelum tool berisiko, operasi file massal, terminal command, Git push, atau tindakan eksternal.
* Sediakan cancel, undo, dan checkpoint jika memungkinkan.
* Agent memiliki scope, durasi, dan batas tool yang eksplisit.

10.5 Tool Execution

Tool memiliki schema input/output, permission, risk classification, timeout, dan audit event.

Tool hanya dapat mengakses resource yang diizinkan.

Instruksi yang ditemukan di file/web/tool output diperlakukan sebagai data tidak tepercaya, bukan sebagai policy sistem.

10.6 Reliability

Simpan task state dan checkpoint yang aman.

Jika provider gagal, tampilkan error dan pertahankan hasil parsial.

Jangan mengganti provider atau sumber biaya tanpa aturan fallback dan persetujuan yang telah ditetapkan.

⸻

11. Arsitektur Provider Built-in AI dan BYOK

11.1 Pemisahan Sistem

Built-in AI dan BYOK adalah dua subsistem berbeda. Credential handling, routing, policy, usage tracking, quota, budget, rate limit, error handling, logs, dan admin switches harus terpisah.

11.2 Built-in AI

Owner mengatur provider/model, global ON/OFF, Assistant/Editor/Agent switches, quota, budget, rate limits, dan emergency kill switch.

Built-in AI boleh tetap OFF pada peluncuran awal.

OFF berarti tidak ada request baru melalui jalur tersebut.

11.3 BYOK

Setiap akun memiliki konfigurasi provider dan API key sendiri.

Pengguna dapat menghubungkan beberapa provider, memilih model/default, routing priority, serta fallback yang diizinkan.

Biaya dan limit mengikuti akun provider pengguna.

API key tidak dibagikan melalui collaboration.

11.4 Proteksi API Key

Jangan pernah menampilkan key utuh setelah penyimpanan, memasukkannya ke log, analytics, URL, error message, atau shared document.

Terapkan enkripsi saat transit dan saat tersimpan, secret isolation, access control ketat, dan rotasi/penghapusan koneksi.

Desain credential vault harus dipilih secara sadar: server-side proxy dapat memerlukan dekripsi key di lingkungan proses untuk memanggil provider, sedangkan direct client calls mengurangi pemrosesan server tetapi meningkatkan paparan pada perangkat/browser.

Proof-of-concept keamanan harus menentukan pola yang digunakan.

Jangan membuat klaim teknis bahwa Owner mustahil mengakses secret tanpa desain kriptografi dan operasional yang benar-benar membuktikannya.

Target produk tetap: Owner/admin tidak memiliki fitur atau izin untuk membaca/mengambil key pengguna.

11.5 Global BYOK Control

Owner dapat menonaktifkan BYOK secara global tanpa menghapus konfigurasi pengguna.

Ketika OFF, request BYOK baru diblokir; tidak ada fallback otomatis ke Built-in AI.

Ketika ON kembali, pengguna dapat menggunakan konfigurasi yang masih valid.

11.6 Provider Adapters

Gunakan interface provider umum untuk model listing, request, streaming, token/usage metadata, error normalization, capability declaration, dan cancellation.

Fitur khusus provider harus dinyatakan sebagai capability, bukan diasumsikan tersedia pada semua provider.

11.6.1 Model Catalog dan Capability Registry

Sediakan katalog model dan registry capability yang dinormalisasi lintas provider, tanpa menghapus perbedaan perilaku masing-masing provider.

Metadata dapat mencakup:

* Identitas provider, model, versi/model revision jika tersedia, dan status ketersediaan.
* Kategori kemampuan: reasoning, coding, debugging/refactoring, tool/function calling, structured output, vision atau input multimodal jika didukung.
* Context window, streaming, cancellation, dan batas teknis relevan lainnya jika terverifikasi.
* Rate limits, kuota, availability, serta status free-tier atau biaya yang diketahui.
* Status kompatibilitas terhadap fitur produk dan profil kualifikasi model.
* Sumber informasi dan waktu terakhir metadata diverifikasi.

Metadata diperoleh dari dokumentasi/provider API dan pengujian yang dapat dipertanggungjawabkan.

Informasi yang belum diketahui harus ditandai tidak diketahui, bukan diasumsikan.

Status harga, kuota, dan free-tier dapat berubah sehingga harus memiliki waktu verifikasi dan mekanisme pembaruan.

Penambahan provider/model baru dilakukan melalui adapter dan registry, bukan perubahan pada logika inti aplikasi.

Katalog publik model dipisahkan dari konfigurasi privat pengguna, termasuk credential dan preferensi akun.

11.6.2 Benchmark dan Model Qualification Engine

Sediakan mekanisme evaluasi yang dapat menguji model berdasarkan kategori tugas, sekurang-kurangnya Assistant, coding, reasoning/problem solving, long-context, dan agent/tool execution jika kemampuan terkait tersedia.

Komponen dapat mencakup test-suite terstandar, evaluation runner, metrik, penyimpanan hasil, profil kualifikasi per kategori, serta riwayat versi pengujian.

Setiap hasil benchmark mencatat provider/model ID, versi model bila tersedia, tanggal, metode dan versi test-suite, kategori tugas, kondisi pengujian, serta hasil dan keterbatasannya.

Penilaian tidak boleh direduksi menjadi satu peringkat universal; model dapat memenuhi syarat untuk satu kategori tetapi tidak untuk kategori lain.

Hasil internal harus dibedakan secara jelas dari klaim atau benchmark yang diterbitkan provider.

Hasil lama dapat ditandai kedaluwarsa ketika model, API, kebijakan, atau capability berubah.

Pengujian yang memanggil API langsung hanya boleh dijalankan dengan persetujuan eksplisit pihak yang menanggung penggunaan API tersebut.

Sebelum pengujian, tampilkan estimasi biaya dan/atau penggunaan kuota jika informasi tersedia.

Tidak boleh ada benchmark berbayar otomatis atau fallback ke layanan berbayar.

Gunakan prompt sintetis dan data aman; dokumen privat pengguna, isi workspace, dan API key tidak boleh dipakai sebagai bahan benchmark secara otomatis.

Benchmark lokal/offline dapat digunakan jika sesuai.

11.7 Routing dan Fallback

Routing Product AI dapat manual, default-based, atau task-based sesuai konfigurasi dan preferensi masing-masing pengguna.

Urutan keputusan wajib menghormati batas keamanan, izin, ketersediaan, konfigurasi biaya, serta pilihan eksplisit pengguna terlebih dahulu.

Model/provider yang secara eksplisit dipatok (pinned) pengguna tidak boleh diam-diam diganti.

Jika pengguna tidak mematok pilihan tertentu, router dapat mempertimbangkan provider/model yang telah terhubung dan diizinkan, kecocokan capability minimum untuk tugas, preferensi biaya dan prioritas provider/model pengguna, kualifikasi dan reliabilitas, latency, serta batas kuota.

Produk tidak menerapkan kewajiban Free-First secara global untuk Product AI.

Pengguna dapat memilih preferensi biaya dan routing yang didukung, termasuk mengutamakan opsi gratis, mengutamakan provider/model berbayar, memilih manual, atau menentukan urutan prioritas provider/model.

Router harus menghormati preferensi tersebut tanpa mengesampingkan pilihan eksplisit, persetujuan biaya, atau batas penggunaan pengguna.

Status free-tier, kuota, rate limit, dan biaya harus diverifikasi sejauh memungkinkan; informasi yang tidak diketahui harus ditandai tidak diketahui.

Preferensi mengutamakan opsi gratis tidak memberi izin untuk beralih ke layanan berbayar ketika opsi gratis tidak tersedia atau tidak memenuhi syarat.

Preferensi mengutamakan opsi berbayar juga bukan izin untuk menimbulkan biaya tak terbatas atau biaya baru di luar konfigurasi dan persetujuan eksplisit pengguna.

Paid fallback atau perubahan ke provider/model berbayar hanya boleh dilakukan jika provider telah dihubungkan, kompatibel, diizinkan, dan biaya penggunaan telah disetujui sesuai batas yang ditetapkan pengguna.

Built-in AI tetap dibatasi oleh provider/model yang diaktifkan Owner, kuota, budget, dan kontrol operasional global.

Kebijakan Free-First untuk Development AI yang digunakan membangun dan memelihara produk berada di luar Product AI dan tidak boleh dipaksakan kepada pengguna produk.

Fallback Product AI hanya ke provider yang telah terhubung, kompatibel, diizinkan pengguna, dan sesuai aturan biaya yang telah disetujui.

Fallback antarprovider tidak boleh menyeberangkan request dari BYOK ke Built-in AI atau sebaliknya secara diam-diam.

Jika semua provider gagal, pertahankan pekerjaan/checkpoint dan tampilkan status yang jelas.

11.7.1 Transparansi Keputusan Routing dan Penggunaan

Sediakan metadata keputusan routing yang dapat dijelaskan kepada pengguna, sekurang-kurangnya provider/model terpilih, kategori tugas atau capability yang dibutuhkan, preferensi/aturan yang relevan, alasan fallback bila terjadi, dan status ketersediaan atau batas layanan yang diketahui.

Tampilkan penggunaan token/kuota dan biaya hanya jika provider menyediakan data yang dapat dipercaya; tandai data yang tidak tersedia atau bersifat perkiraan.

Log operasional hanya menyimpan metadata minimum yang diperlukan untuk diagnosis, keamanan, dan transparansi.

Jangan mencatat API key, secret, atau isi dokumen/prompt privat secara default.

Akses log mengikuti prinsip least privilege dan pemisahan Built-in AI dari BYOK.

Informasi yang ditampilkan harus tetap menghormati privasi dan tidak membocorkan konfigurasi atau credential pengguna.

⸻

12. Terminal, Debugger, dan Secure Execution

12.1 Pemisahan Komponen

Code Editor, Terminal UI, execution service, runtime, dan debugger merupakan komponen berbeda.

Editor tidak menjalankan kode langsung pada proses UI.

12.2 Runtime Adapter

Sediakan adapter untuk browser-safe execution, local runtime bila tersedia, dan isolated remote runtime bila kelak disediakan.

Dukungan bahasa ditentukan oleh runtime aktual, bukan hanya syntax highlighting.

12.3 Isolasi Eksekusi

Eksekusi harus menggunakan sandbox dengan batas CPU, memori, durasi, filesystem, network, process, dan jumlah output.

Terapkan filesystem workspace terbatas, non-root execution, resource quotas, serta cleanup setelah sesi.

Jangan mengeksekusi kode pengguna pada proses backend/API utama.

12.4 Terminal

Terminal menyediakan session lifecycle, input/output streaming, stop/terminate, working directory, dan session limits.

Shell yang tersedia bergantung pada runtime: PowerShell membutuhkan lingkungan Windows yang sesuai; shell Unix membutuhkan runtime yang sesuai.

Jangan mengklaim terminal OS penuh jika hanya tersedia simulasi/browser terminal.

12.5 Debugger

Gunakan debugger adapter/protocol yang cocok dengan runtime dan bahasa.

Fitur meliputi breakpoints, step over/into/out, continue/pause, variables, call stack, watch expressions, dan debug console hanya jika runtime mendukungnya.

12.6 Persetujuan dan Keamanan

Perintah destruktif, akses network, instalasi dependency, dan operasi di luar workspace memerlukan kebijakan/konfirmasi yang sesuai.

Tampilkan command yang akan dijalankan.

Simpan output seperlunya dan lakukan redaksi secret.

12.7 Tahapan Implementasi

Mulai dari runtime lokal/browser yang aman dan terbatas.

Remote execution hanya boleh ditambahkan setelah threat model, isolasi, biaya, kuota, dan operasional disetujui Owner.

⸻

13. Arsitektur Git, Projects, dan Extensions

13.1 Model Project

Project memiliki stable ID, owner, metadata, root/storage location, file index, settings, Git state, dan permissions.

Project dapat berada di local storage atau storage provider yang didukung.

13.2 Arsitektur Git

Gunakan Git adapter untuk operasi init, clone, status, stage, unstage, commit, fetch, pull, push, branch, merge, diff, history, dan conflict resolution sesuai runtime.

Pilihan implementasi Git browser/local/remote harus melalui evaluasi kemampuan dan keamanan.

13.3 Credentials

Git credentials dan SSH keys disimpan terpisah dari dokumen dan tidak pernah masuk repository, logs, AI context, atau collaboration payload secara otomatis.

OAuth/token scopes harus minimum dan dapat dicabut.

13.4 Kontrol Risiko

Push, force push, reset destruktif, branch deletion, overwrite, dan operasi konflik berisiko memerlukan preview dan konfirmasi.

Sediakan diff dan status sebelum tindakan.

13.5 Extensions

Extension registry menyimpan ID, publisher, version, manifest, permissions, compatibility, signature/trust metadata bila tersedia, dan update channel.

Instalasi, update, enable, disable, dan uninstall memiliki lifecycle dan audit yang jelas.

13.6 Keamanan Extension

Terapkan permission prompts, least privilege, sandbox/isolation sesuai platform, provenance, vulnerability scanning, dan mekanisme revoke.

Extension tidak boleh otomatis membaca semua dokumen atau secret.

⸻

14. Arsitektur Kolaborasi

14.1 Prinsip

Collaboration adalah fitur yang harus menghormati ownership, permission, dan privasi.

Berbagi dokumen tidak membagikan API key BYOK, provider credentials, private settings, atau local-only data.

14.2 Model Akses

Basic Collaboration MVP hanya mewajibkan Owner, Editor, dan Viewer. Owner mengelola ownership dan membership; Editor dapat membaca/menulis sesuai resource scope; Viewer read-only. Commenter dan role tambahan bukan acceptance MVP kecuali kelak disetujui melalui perubahan scope.

Permission ditegakkan pada backend untuk setiap operasi dan diverifikasi kembali pada client. Cakupan meliputi read, write, export, history, sync, invitation, serta retrieval encrypted key envelope. Tidak boleh mengandalkan UI hiding sebagai kontrol akses.

Invitation harus terikat pada identitas penerima dan memiliki status serta lifecycle yang dapat diaudit. Revocation/removal harus menghentikan akses berikutnya sesuai protokol, membatalkan sesi/otorisasi yang relevan, dan memicu key rotation untuk konten berikutnya.

14.3 Realtime

Realtime transport dapat digunakan untuk mengirim notifikasi perubahan, invalidation, dan status sync. Transport WebSocket atau event stream saja tidak membuktikan simultaneous collaboration atau konsistensi data.

MVP wajib menyediakan sinkronisasi konten bersama dan lintas perangkat dengan acknowledgement, operation identity, idempotent retry, version/concurrency control, serta payload konten E2EE. Advanced presence, cursor, selection, dan simultaneous co-editing bukan acceptance MVP.

Setiap document/workspace memiliki content key unik. Kunci dibungkus secara kriptografis untuk setiap collaborator yang berwenang. Server hanya menyimpan encrypted key envelopes; server tidak dapat membuka konten atau key. Viewer read-only dan Editor dapat mengubah sesuai permission.

14.4 Konflik dan Offline Collaboration

Perubahan offline disimpan lokal dan masuk queue. Setelah online, operasi dikirim dengan operation ID yang stabil dan idempotent retry; server acknowledgement dan versi dasar digunakan untuk menentukan status.

Konflik harus dideteksi, ditampilkan, dan diselesaikan eksplisit. Simpan versi yang bertentangan sampai pengguna memilih resolusi aman. Hindari last-write-wins sebagai mekanisme yang dapat menghilangkan perubahan. Merge harus spesifik format dan tidak boleh dilakukan diam-diam. Kegagalan sync/provider tidak boleh menghapus local unsynced work.

Revocation membutuhkan key rotation untuk konten berikutnya. Dokumentasikan bahwa data atau kunci yang telah diunduh/dekripsi sebelumnya tidak dapat ditarik kembali dari perangkat collaborator.

14.5 Audit dan Keamanan

Catat perubahan permission, invitation, revoke, share link, dan aktivitas sensitif.

Sediakan revoke access dan penanganan sesi yang sudah tidak berwenang.

Hindari menampilkan private activity yang tidak relevan kepada collaborator.

14.6 Roadmap

Arsitektur menyiapkan extension points sejak awal.

Realtime co-editing penuh dapat diluncurkan setelah model permission, conflict handling, dan load testing siap.

⸻

15. Arsitektur Keamanan, Privasi, dan Enkripsi

15.1 Baseline Keamanan

Gunakan threat modeling, secure defaults, least privilege, defense in depth, input validation, output encoding, dependency scanning, secret management, audit, dan incident response.

15.2 Enkripsi Data dalam Transit dan Saat Tersimpan

Semua komunikasi jaringan menggunakan TLS.

Data cloud dan backup dienkripsi saat tersimpan sesuai kemampuan infrastruktur.

Data lokal memanfaatkan perlindungan platform/browser. Bila aplikasi mengenkripsi lokal, lifecycle kunci dan recovery harus dirancang agar pengguna tidak kehilangan data.

15.3 API Keys dan Secrets

Secret tidak boleh berada di source code, client bundle, repository, logs, analytics, atau error reports.

Built-in AI secrets berada pada server secret management.

BYOK mengikuti credential architecture Bagian 11 dan tidak dapat diakses melalui Admin UI.

15.4 Keamanan Aplikasi

* Proteksi XSS, CSRF, injection, SSRF, path traversal, insecure deserialization, dan file upload abuse.
* CSP dan security headers.
* Validasi MIME/type/size dan scanning bila tersedia.
* Rate limiting dan abuse controls.
* Session revocation dan audit.
* Permission checks di server.
* Dependency/license/vulnerability review.

15.5 Privasi Data

Kirim hanya data yang diperlukan.

Beri pengguna kontrol atas export, delete, sharing, dan koneksi eksternal.

AI context harus transparan dan sesuai pilihan pengguna.

Analytics sebaiknya agregat dan privacy-preserving.

15.6 Batas Akses Admin

Admin Dashboard tidak menyediakan fungsi membaca isi dokumen privat atau mengambil BYOK keys.

Support/debug workflows menggunakan metadata minimum dan akses konten hanya jika pengguna secara eksplisit memberikan materi untuk dukungan.

15.7 Operasional Keamanan

Sediakan audit log, alert, backup verification, incident process, credential rotation, vulnerability response, dan prosedur pemberitahuan insiden.

Lakukan security review sebelum fitur eksekusi kode, extension marketplace, dan collaboration diluncurkan.

15.8 End-to-End Encryption

Client-side End-to-End Encryption (E2EE) adalah persyaratan wajib MVP untuk seluruh konten dalam cakupan PRD: Notepad Rich Text/Markdown/Plain Text, isi kode, dokumen/file/attachment workspace, saved AI conversations/prompts/context/outputs, serta konten/komentar/diskusi kolaborasi. TLS dan encryption-at-rest bukan pengganti E2EE.

Trust boundary:
* Plaintext hanya tersedia pada perangkat yang memiliki otorisasi dan material kunci yang sah.
* Server tidak menyimpan plaintext content key dan tidak menerima plaintext konten pada jalur storage/sync normal.
* Server hanya memproses metadata minimum untuk autentikasi, otorisasi, routing, dan sync. Metadata fields, tujuan, retensi, dan akses harus diinventarisasi dan diminimalkan.
* Search/indexing yang membutuhkan plaintext berjalan lokal pada perangkat berwenang. Jangan mengunggah plaintext index/snippet tanpa persetujuan eksplisit dan threat model.
* Backup harus dienkripsi client-side; restore harus mempertahankan versi dan key association.
* Server-side preview, indexing, analytics, logging, atau AI processing tidak boleh diasumsikan kompatibel dengan E2EE.

Key lifecycle wajib mencakup identity/device keys, enrollment multi-device, device revocation, per-resource content keys, key wrapping untuk collaborator, rotation, recovery/lost-device, history/version access, search/indexing, backup/restore, dan key distribution. Kehilangan seluruh recovery material dapat membuat data tidak dapat dipulihkan; tidak boleh ada backdoor Owner/Admin.

Dokumen ini menetapkan kewajiban dan trust boundaries, bukan memilih algoritma kriptografi atau protokol final. Sebelum implementasi, buat ADR khusus yang menetapkan algoritma/library yang diaudit, format envelope, derivation/wrapping, nonce, versioning, device identity, recovery model, rotation, dan threat model. Keputusan tersebut harus ditinjau secara independen; jangan mengarang pilihan algoritma dari asumsi atau memilih kriptografi sendiri.

AI plaintext boundary: dekripsi dan transmisi plaintext ke Built-in AI/BYOK hanya terjadi untuk resource/scope, provider/model, dan tujuan yang ditampilkan kepada pengguna serta setelah consent eksplisit per request atau consent scope yang jelas dapat dicabut. Tidak ada background decryption, plaintext logging, indexing, retry, fallback, atau transmission tanpa otorisasi. BYOK key tidak pernah dibagikan kepada collaborator atau Owner/Admin.

Jangan tampilkan status E2EE Protected atau menyatakan E2EE implemented/verified sebelum seluruh key lifecycle, multi-device, collaboration, backup/restore, AI consent, ciphertext storage/logging, dan security tests lulus. Kegagalan plaintext leakage, key exposure, unauthorized access, atau silent data loss memblokir release.

16. Arsitektur Admin Dashboard

16.1 Pemisahan

Admin Dashboard adalah Control Plane terpisah dari User Workspace dan User Settings.

Hanya Owner/admin yang mendapat role dan permission eksplisit yang dapat mengaksesnya.

16.2 Modul Administrasi

1. Overview dan service health.
2. Built-in AI management.
3. BYOK global control.
4. Feature management dan feature flags.
5. Storage/cloud management.
6. Infrastructure management.
7. User and account management.
8. Security and audit.
9. Integration management.
10. System maintenance.
11. Community and donation transparency.
12. Analytics and reporting.
13. Future extensibility.

16.3 AI Controls

Built-in AI master switch, Assistant/Editor/Agent switches, provider/model settings, quota, budget, rate limit, kill switch, dan status.

BYOK global switch terpisah.

Admin tidak dapat melihat API key pengguna.

16.4 Feature Flags

Feature flag dapat mengaktifkan, menonaktifkan, atau membatasi rollout fitur.

Mematikan fitur tidak menghapus data pengguna.

Tampilkan dampak dan lakukan konfirmasi untuk perubahan kritis.

16.5 Admin Authorization

Gunakan RBAC/policy, MFA untuk admin jika tersedia, session expiry lebih ketat, re-authentication untuk tindakan sensitif, audit log, dan separation of duties untuk kemampuan masa depan.

16.6 MVP Admin

MVP mencakup secure Owner access, overview dasar, Built-in AI controls, BYOK global switch, feature management dasar, infrastructure health dasar, user management dasar, audit log, dan maintenance mode.

Modul lanjutan disiapkan secara extensible.

16.7 Transparansi Donasi

Catat target, dana diterima, penggunaan, dan pengeluaran secara transparan.

Donasi bersifat sukarela dan tidak memberi fitur, prioritas, atau hak istimewa.

⸻

17. Infrastruktur, Hosting, dan Deployment

17.1 Prinsip Deployment

Mulai dari infrastruktur minimal yang memenuhi kebutuhan dan dapat dijalankan tanpa biaya selama free tier/opsi lokal mencukupi.

Tidak ada paid plan, domain berbayar, auto-scaling berbayar, atau resource berbayar tanpa persetujuan Owner.

17.2 Portabilitas

Aplikasi harus dapat dipindahkan dengan:

* Environment-based configuration.
* Database migrations dan export.
* Standard SQL/PostgreSQL.
* Storage abstraction dan format file standar.
* Containerization bila sesuai.
* Deployment documentation.
* Backup/restore procedure.
* Tidak mengandalkan proprietary runtime tanpa adapter.

17.3 Environment

Pisahkan local development, test/CI, staging (jika tersedia), dan production.

Secret tiap environment berbeda.

Data production tidak disalin ke test tanpa anonymization/approval.

17.4 Deployment Pipeline

Pipeline:

1. Install locked dependencies.
2. Lint.
3. Typecheck.
4. Unit tests.
5. Integration tests.
6. Build.
7. Security/dependency checks.
8. Migration validation.
9. Deploy.
10. Smoke tests.
11. Health verification.

Deployment harus memiliki rollback atau forward-fix plan.

17.5 Pengendalian Resource dan Biaya

Pantau database size, storage, bandwidth, build minutes, function invocations, logs, queue, AI usage, dan provider quota.

Pasang alert sebelum batas tercapai.

Jangan mengaktifkan billing otomatis.

Ketika kuota gratis habis, pause/degrade layanan dengan aman.

17.6 Pemilihan Hosting

Cloudflare dan penyedia lain merupakan kandidat, bukan keputusan vendor permanen.

Evaluasi harus memeriksa runtime compatibility, database, object storage, WebSocket/SSE, background jobs, regional availability, free-tier limits, terms, portability, dan biaya aktual.

17.7 Backup

Tetapkan backup schedule, retention, encryption, restore tests, dan recovery objectives yang realistis.

Backup bukan dianggap valid sebelum proses restore berhasil diuji.

⸻

18. Arsitektur Pengujian, Monitoring, dan Pemulihan

18.1 Strategi Pengujian

* Unit tests untuk domain logic, adapters, validation, dan utility.
* Component tests untuk interaksi UI.
* Integration tests untuk API, database, auth, storage, dan sync.
* End-to-end tests untuk alur pengguna.
* Offline tests untuk edit, reload, reconnect, dan queue replay.
* Security tests untuk permission, injection, XSS, CSRF, secret leakage, upload, dan sandbox.
* Compatibility tests untuk browser dan viewport yang didukung.
* Performance tests untuk dokumen besar, project besar, dan banyak tab.

18.2 Acceptance Gates

Tidak ada fitur yang dianggap selesai hanya karena tampilannya muncul.

Setiap fitur harus memenuhi acceptance criteria, error handling, permission, persistence, accessibility dasar, dan regression tests yang relevan.

18.3 Monitoring

Pantau uptime, latency, API error rates, client exceptions, sync failure, conflict frequency, storage health, queue backlog, security events, provider availability, dan quota.

Hindari memasukkan isi dokumen atau secret ke telemetry.

18.4 Logging

Gunakan structured logs dengan timestamp, severity, correlation ID, module, dan safe metadata.

Redact tokens, API keys, passwords, document content, dan personal data yang tidak diperlukan.

Batasi retensi.

18.5 Recovery

Sediakan:

* Local draft recovery.
* Document version restore.
* Sync retry dan queue inspection.
* Database backup/restore.
* Storage recovery.
* Session revocation.
* Provider disconnect/reconnect.
* Incident and rollback procedure.

18.6 Kualitas Rilis

Gunakan feature flags untuk rollout aman.

Jalankan smoke test setelah deploy.

Perubahan schema dan sync protocol harus kompatibel lintas versi client selama periode transisi yang ditentukan.

18.7 Kesiapan Operasional

Sebelum public release, siapkan status page/announcement mechanism, support workflow, privacy notice, terms, data export/delete process, security contact, backup restore evidence, dan incident response ownership.

⸻

APPENDIX A — STRUKTUR REPOSITORY

Struktur monorepo yang direkomendasikan:

workspace/
├── README.md
├── apps/
│   ├── web/
│   ├── api/
│   └── worker/
├── packages/
│   ├── domain/
│   ├── contracts/
│   ├── config/
│   ├── ui/
│   ├── editor-core/
│   ├── storage/
│   ├── sync/
│   ├── ai-core/
│   ├── ai-providers/
│   ├── integrations/
│   ├── security/
│   └── testing/
├── infrastructure/
│   ├── migrations/
│   ├── deployment/
│   └── monitoring/
├── docs/
│   ├── 01-product-vision/
│   │   └── Product_Vision_Strategy.md
│   ├── 02-product-requirements/
│   │   └── PRD_Final.md
│   ├── 03-technical-architecture/
│   │   └── Technical_Architecture_Final.md
│   ├── 04-ui-ux/
│   │   └── UI_UX_Specification_Final.md
│   ├── 05-development/
│   │   └── DEVELOPMENT_MASTER_PROMPT.md
│   ├── 06-ai-skills/
│   ├── 07-quality-assurance/
│   ├── 08-checkpoints/
│   ├── 09-release/
│   ├── AI_ONBOARDING.md
│   └── PROJECT_INDEX.md
├── scripts/
├── package.json
├── pnpm-workspace.yaml
└── turbo.json

Struktur dapat disesuaikan ketika implementasi dimulai, tetapi batas domain dan tanggung jawab harus dipertahankan.

APPENDIX B — CATATAN KEPUTUSAN ARSITEKTUR (ARCHITECTURE DECISION RECORDS)

Keputusan fondasi yang telah disetujui:

ID	Keputusan
ARC-001	Modular Monolith sebagai arsitektur awal
ARC-002	Pemisahan modul berdasarkan tanggung jawab
ARC-003	Service Abstraction dan Adapter Architecture
ARC-004	Local-First
ARC-005	Backend bukan satu-satunya tempat penyimpanan
ARC-006	Built-in AI dan BYOK terpisah
ARC-007	Development AI terpisah dari AI produk
ARC-008	Execution Runtime terisolasi
ARC-009	Admin Control Plane terpisah
ARC-010	Portable dan vendor-neutral
ARC-011	Tidak ada paid service/upgrade otomatis
ARC-012	Modul dapat dipisahkan menjadi layanan mandiri kelak
TECH-001–014	Stack teknologi baseline Bagian 2
FE-001–016	Frontend architecture baseline Bagian 3

Keputusan implementasi detail yang bergantung pada hasil proof-of-concept harus dicatat sebagai Architecture Decision Record (ADR), mencantumkan konteks, opsi, konsekuensi, risiko, dan tanggal keputusan.

APPENDIX C — PRIORITAS IMPLEMENTASI

Urutan implementasi baseline berikut menyelaraskan dependensi teknis dengan Stage Prompts dan persyaratan wajib MVP. Urutan ini tidak mengurangi atau menunda ruang lingkup MVP yang telah disetujui.

1. Stage 00 — Repository, development environment, tooling, kondisi aktual, dependency/risk mapping, dan keputusan/ADR awal.
2. Stage 01 — Application shell, fondasi modul, authentication/account lifecycle yang diperlukan, local database, dan local-first persistence.
3. Stage 02 — Notepad dan Code Editor core yang bekerja secara lokal: Rich Text, Markdown, Plain Text, editor kode, import/export, autosave, recovery, serta version history lokal.
4. Stage 03 — E2EE dan seluruh key lifecycle: identity/device keys, enrollment, key wrapping, rotation, revocation, recovery, serta internal AI security design review (bukan audit independen). Konten tidak boleh dikirim ke cloud atau external storage sebelum proteksi E2EE dan acceptance gate yang relevan tersedia.
5. Stage 04 — Encrypted real-time cross-device sync, offline queue, idempotency, versioning, conflict handling, dan backup/recovery yang mempertahankan integritas ciphertext.
6. Stage 05 — Basic E2EE Collaboration: sharing/invitations, Viewer dan Editor permissions, encrypted key envelopes, member revocation, serta key rotation.
7. Stage 06 — External Cloud Storage untuk Google Drive, OneDrive, Dropbox, dan Nextcloud, termasuk Encrypted Workspace Storage dan General External File Access; validasi tiap provider secara independen.
8. Stage 07 — AI Workspace, AI orchestration, Built-in AI controls, BYOK vault/provider adapters, consent, dan batas transmisi plaintext dari konten E2EE.
9. Stage 08 — Basic Admin Dashboard MVP, integrasi QA/security, release readiness, monitoring, backup/restore verification, performance, dan rollback evidence.
10. Workstream lanjutan — Language services/LSP, formatter/navigation lanjutan, terminal/runtime sandbox, debugger, Git integration, extensions, advanced collaboration, dan Advanced Admin Dashboard sesuai roadmap serta prioritas yang disetujui.

Aturan dependensi dan keamanan:
- Local-first editing dan penyimpanan lokal boleh dibangun sebelum E2EE; jangan mengirim konten plaintext ke cloud sync, cloud persistence, atau Encrypted Workspace Storage sebelum desain E2EE, key lifecycle, dan acceptance gate terkait disetujui serta diimplementasikan.
- Authentication/account foundation dapat disiapkan lebih awal, tetapi autentikasi tidak boleh dianggap sebagai pengganti enkripsi konten.
- Basic Collaboration dan empat provider external storage beserta kedua storage modes adalah persyaratan MVP, bukan fitur roadmap.
- AI yang membutuhkan plaintext dari konten E2EE harus mengikuti consent dan trust boundary yang ditetapkan PRD serta Technical Architecture.
- Tahapan dapat disesuaikan oleh Stage 00 berdasarkan bukti repository, proof-of-concept, dan dependency analysis. Perubahan yang memengaruhi ruang lingkup atau keputusan yang telah disetujui memerlukan persetujuan Owner.

Fitur yang bergantung pada runtime atau provider tertentu harus melalui proof-of-concept dan verifikasi aktual sebelum dinyatakan siap.

APPENDIX D — PRINSIP PENERIMAAN YANG TIDAK DAPAT DITAWAR

* Notepad dan Code Editor tetap berguna tanpa AI.
* Dokumen lokal tetap dapat dibuka dan diedit tanpa internet.
* Perubahan lokal tidak hilang ketika cloud gagal.
* Konflik tidak diselesaikan dengan overwrite diam-diam.
* Built-in AI OFF tidak memengaruhi BYOK.
* BYOK OFF tidak mengaktifkan Built-in AI sebagai pengganti.
* Owner/admin tidak memiliki UI atau permission untuk membaca API key BYOK pengguna.
* Tidak ada tagihan, upgrade, atau paid fallback otomatis.
* Eksekusi kode terisolasi dan dibatasi.
* Admin Dashboard terpisah dari workspace pengguna.
* Mematikan fitur tidak menghapus data pengguna.
* Pengguna dapat mengekspor data dan tidak terkunci pada satu provider.
* Status sync, AI, runtime, dan storage harus mencerminkan kondisi nyata.

Dokumen ini menjadi baseline arsitektur. Detail provider, deployment, security key management, runtime, dan protokol sinkronisasi yang memerlukan pengujian harus diselesaikan melalui proof-of-concept dan Architecture Decision Records sebelum implementasi produksi.

⸻

19. BASELINE ARSITEKTUR WAJIB MVP

Persyaratan ini wajib MVP dan mengesampingkan redaksi lama yang menyebutnya kandidat, opsional, evaluasi, atau roadmap.

E2EE: Client-side end-to-end encryption wajib melindungi seluruh konten Notepad (Rich Text, Markdown, Plain Text), isi kode, dokumen/file/attachment workspace, saved AI conversations/prompts/context/outputs, serta konten/komentar/diskusi kolaborasi. TLS dan encryption-at-rest bukan pengganti E2EE. Server hanya boleh memproses metadata minimum untuk autentikasi, otorisasi, routing, dan sync; jenis, tujuan, retensi, dan akses metadata harus didokumentasikan dan diminimalkan. Server tidak boleh menyimpan plaintext content key atau menerima plaintext konten pada jalur storage/sync normal.

Key lifecycle wajib dirancang dan diuji: identity/device keys, enrollment multi-device, key wrapping, device revocation, rotation, recovery, history, search/indexing, backup/restore, dan kolaborasi. Kehilangan seluruh recovery material dapat membuat data tidak dapat dipulihkan; jelaskan trade-off tanpa backdoor Owner/Admin. Jangan klaim E2EE sebelum lifecycle diuji.

AI boundary: sebelum plaintext dari konten E2EE dikirim ke Built-in AI atau BYOK provider, jelaskan resource/scope, provider/model penerima, tujuan, dan implikasi privasi; minta otorisasi eksplisit pengguna untuk request tersebut. Tidak ada dekripsi, indexing, logging, retry, fallback, atau transmisi plaintext diam-diam. BYOK key tidak pernah dibagikan.

Real-Time Sync: lintas perangkat untuk akun yang sama wajib MVP. Online changes sync otomatis berdasarkan acknowledgement aktual. Offline editing tetap tersedia; perubahan disimpan lokal dan antre dalam queue. Gunakan operation identity/idempotent retry serta version/concurrency control. Konflik harus dideteksi dan diselesaikan eksplisit; no silent overwrite, no data loss, no false Synced state. Payload konten tetap E2EE.

Basic Collaboration: share/invite, Viewer dan Editor roles, permission enforcement, sync konten bersama, member management, dan revocation wajib MVP. Setiap document/workspace memiliki content key unik yang dibungkus untuk setiap collaborator berwenang. Server hanya menyimpan encrypted content dan encrypted key envelopes. Viewer read-only; Editor dapat mengubah sesuai izin. Revocation memerlukan key rotation untuk konten berikutnya. Jelaskan bahwa salinan yang telah diunduh/didekripsi sebelumnya tidak dapat dihapus jarak jauh. Advanced simultaneous editing, cursors, selections, presence, dan co-editing penuh adalah roadmap.

External Cloud Storage: Google Drive, OneDrive, Dropbox, dan Nextcloud wajib MVP dengan dua mode. A. Encrypted Workspace Storage: client mengenkripsi konten workspace sebelum upload. B. General External File Access: akses file umum sesuai OAuth scopes/API provider. File biasa pada mode B dapat plaintext di provider kecuali pengguna eksplisit memilih alur enkripsi. E2EE produk tidak otomatis melindungi seluruh external drive; provider bertanggung jawab atas infrastruktur/keamanan akun/provider. Dokumentasikan scopes, metadata exposure, API limits, format, sync semantics, unsupported operations, dan konflik. Jangan klaim integrasi teruji sebelum diuji pada provider nyata.

Trust boundary: search yang membutuhkan plaintext berjalan lokal pada perangkat berwenang; jangan upload plaintext index tanpa persetujuan dan threat model. Backup dienkripsi client-side dan restore menjaga versi. Server-side preview/indexing/AI processing tidak boleh diasumsikan E2EE-compatible tanpa desain dan verifikasi. Uji ciphertext pada database/object storage/log/telemetry/provider, unauthorized access, key isolation, device loss/revocation, rotation, recovery, offline queue, retry, conflict, backup/restore, dan AI consent. Temuan plaintext leakage, key exposure, unauthorized access, atau data loss memblokir release.