# Stage 02 — Laporan Implementasi Inti Professional Notepad dan Code Editor

- Tanggal eksekusi: 2026-12-19.
- Branch kerja: `docs/cross-document-audit-2026-12` (workspace lokal: `freebuff/fb99e7f3639d9bba1c387a5f`).
- Base commit sebelum Stage 02: `09c11afbbe3182fa3c8633bcfe62c463c7699ecd`.
- Commit sumber Stage 02: `490a3d696fc3b45b14af72ea402a4af162bd71d3` (sudah di-commit dan di-push ke branch kerja).
- GitHub Actions CI Stage 02: run `50452958441`, conclusion `success` (https://github.com/axvme/TBD/actions/runs/50452958441).
- Status: **Executed — koreksi audit selesai; menunggu review assistant**. Stage 02 sudah ada di GitHub dan CI lulus; koreksi audit ada di commit `43b39287395a372f62dcb15d75f09bba8e64f4ad` dengan CI run `50457224130` conclusion `success`. Laporan ini juga disalin ke root `STAGE_02_IMPLEMENTATION_REPORT.md`. Status ini bukan production-readiness atau independent security review.
- `docs/11-stage-00/` tetap untracked dan tidak diubah.

## 1. Ringkasan hasil

- Tiga mode Notepad lokal: Rich Text (Tiptap/ProseMirror), Markdown (CodeMirror 6 + pratinjau), dan Plain Text (CodeMirror 6).
- Code Editor lokal berbasis CodeMirror 6 dengan registry bahasa yang disetujui, syntax highlighting dimuat dinamis, tab multi-dokumen, pencarian/penggantian, undo/redo, pemilihan bahasa, dan status jujur.
- Document lifecycle lokal: buat, buka, rename, favorit, terbaru, duplikat, pindah proyek, impor, ekspor, hapus aman ke Sampah lokal, pulihkan, dan hapus permanen dengan konfirmasi.
- Konten file tidak dikenal/tidak didukung dipertahankan apa adanya. BOM UTF-8, CRLF/CR, dan Unicode tidak diubah diam-diam, termasuk saat diedit. File biner, UTF-8 tidak valid, kosong, atau terlalu besar ditolak dengan pesan eksplisit tanpa mengubah file asli.
- Autosave lokal (debounce 700 ms) + indikator belum tersimpan + draf pemulihan sinkron di localStorage + banner pemulihan eksplisit saat dokumen dibuka kembali.
- Layout desktop/tablet/mobile, dialog library/explorer seluler, mobile keyboard accessory bar, mode fokus, dan dukungan keyboard/ARIA.
- AI tetap opsional dan tidak aktif; editor berjalan penuh secara lokal/offline tanpa mengirim konten ke AI atau server.
- Tidak ada klaim E2EE, cloud sync, collaboration, provider file operations, LSP, terminal, debugger, eksekusi kode, atau extensions.

## 2. Keputusan teknis dalam batas baseline

- **Kontrak & data lokal**: `DocumentFormat` ditambah `"code"`. Dokumen memiliki field baru `language`, `favorite`, `lastOpenedAt`, `deletedAt`, `originalFilename`, `unsupportedFormat` dengan default aman untuk baris lama. Skema Dexie tetap v2 (field baru tidak diindeks; normalisasi saat baca) sehingga tidak perlu migrasi baru. Repository menambah query/aksi favorit, terbaru, buka, duplikat, pindah proyek, soft delete, restore, dan hapus permanen; update proyek memakai transaksi `documents + projects`.
- **Preferensi**: `editorFontSize`, `editorWordWrap`, `editorLineNumbers`, `editorTabSize`, `markdownViewMode`, `notepadOpenIds`, `notepadActiveId`, `codeOpenIds`, `codeActiveId` (preferensi tetap per perangkat, key `"app"` seperti Stage 01).
- **Stack editor**: Tiptap 2.11.5 untuk Rich Text; CodeMirror 6 (`@codemirror/state/view/commands/language/search/autocomplete`, lang packages resmi, legacy modes) untuk Markdown, Plain Text, dan Code. `@radix-ui/react-dropdown-menu` untuk menu Aksi dokumen.
- **Markdown**: `marked` + `marked-highlight` + `highlight.js` (subset bahasa) + DOMPurify. Raw HTML disanitasi, script/iframe/img remote/event handler/`javascript:` dihapus, tautan eksternal memakai `noopener noreferrer nofollow`; pratinjau, ekspor HTML, dan cetak memakai renderer yang sama.
- **Rich Text**: HTML disanitasi sebelum disimpan/diekspor; style difilter ke properti aman (warna, background, font, ukuran, alignment); gambar remote dan event handler dihapus.
- **Kompatibilitas format**: impor `.md`/`.markdown`/`.txt`/`.log` di Notepad tetap sesuai formatnya. Format lain/impor tak dikenal tidak dikonversi: disimpan sebagai format `code` dengan `unsupportedFormat`/`originalFilename` bila perlu, lalu diarahkan ke Code Editor dengan pemberitahuan.
- **Ukuran impor**: maksimum 2.000.000 byte/karakter, selaras dengan batas `content` pada skema kontrak; pelanggaran ditolak dengan pesan ukuran eksplisit.
- **Line ending**: CodeMirror menormalkan baris ke LF di memori; helper `toLf`/`applyLineEnding` mengembalikan gaya line ending asli dokumen (CRLF/CR/LF) pada setiap perubahan sehingga file impor tidak berubah diam-diam. BOM UTF-8 dipertahankan (`TextDecoder` dengan `ignoreBOM: true`).
- **Ekspor PDF**: hanya melalui dialog cetak browser dengan label jujur "Cetak / Simpan sebagai PDF"; tidak ada library PDF dan tidak ada klaim pembuatan PDF langsung. Popup dibuka tanpa flag `noopener` (browser mengembalikan `null` untuk flag itu meski jendela terbuka), lalu `popup.opener = null` diset segera sebelum konten ditulis agar opener terisolasi. Popup yang benar-benar diblokir dilaporkan sebagai error di dialog ekspor. Konten ekspor tetap tanpa skrip.
- **Pemulihan**: snapshot sinkron `tbd:recovery:v1:<scope>:<documentId>` di localStorage saat `beforeunload`/`pagehide`/hidden-in-flight gagal, dan saat tab kotor ditutup tanpa menyimpan. Banner hanya muncul bila snapshot berbeda dari dokumen tersimpan; pengguna memilih "Pulihkan perubahan" atau "Buang draf pemulihan". Snapshot dihapus setelah simpan sukses.
- **Penyimpanan & konflik**: update memakai `baseVersion`; konflik tidak menimpa diam-diam. UI menampilkan error simpan, tombol "Coba simpan lagi" dan "Simpan sebagai salinan".

## 3. Cakupan yang diimplementasikan

### 3.1 Notepad

- **Rich Text**: toolbar undo/redo, gaya paragraf H1–H6, bold/italic/underline/strike, daftar butir/bernomor/tugas, font family & ukuran, warna teks/sorotan, alignment, kutipan, garis pemisah, blok kode, tautan tervalidasi, tabel (tambah/hapus baris/kolom/tabel), pencarian/penggantian, kontrol "lainnya" untuk layar sempit.
- **Markdown**: mode Editor / Pratinjau / Split tersimpan di preferensi; pratinjau GFM (tabel, task list, blok kode ber-highlight) tersanitasi; status kata, karakter, waktu baca, line ending, encoding, jumlah baris; toolbar cari/ganti, undo/redo, word wrap, nomor baris, tab size, font size.
- **Plain Text**: editor CodeMirror, pencarian/penggantian, undo/redo, pengaturan tampilan, status kata/karakter/waktu baca/line ending/encoding/baris.
- **Tema**: token warna light/dark untuk selection, find match, bracket match, dan sintaks; gaya konten Rich Text/Markdown untuk kedua tema.

### 3.2 Code Editor

- Registry bahasa mencakup daftar PRD: HTML, CSS, JavaScript, JSX, TypeScript, TSX, Python, PHP, Java, Go, C#, Rust, C, C++, Assembly (GAS), JSON, XML, YAML, SQL, Bash/Shell, PowerShell, Markdown, TOML, Dockerfile, Ruby, Swift, Kotlin, plus Plain Text. Deteksi dari ekstensi/nama file, heuristik konten best-effort, dan pemilihan manual 28 opsi.
- Syntax highlighting dimuat on-demand dan di-cache; dokumen di atas 500.000 karakter menonaktifkan parser berat sementara dan memberi pemberitahuan.
- Tab dokumen multi-file dengan indikator kotor, tombol tutup, navigasi keyboard panah/Home/End, dan pemulihan tab aktif setelah reload.
- Pencarian/penggantian kustom dengan opsi case sensitive/regex, hitung kecocokan, ganti satu/semua, dan regex invalid dilaporkan tanpa crash. CodeMirror search dipakai untuk highlight/command; panel bawaan disembunyikan.
- Go-to-line, status bar (baris/kolom, seleksi, indentasi, UTF-8, line ending, bahasa, word wrap, jumlah baris), dan label jujur "Language service (LSP): tidak aktif" / "LSP: tidak aktif".
- File format tak dikenal menampilkan pemberitahuan "Format tidak dikenal — konten dipertahankan" dan nama file asli; ekspor file kode mempertahankan nama asli dan konten apa adanya.

### 3.3 Document lifecycle, impor, ekspor

- Library/explorer lokal dengan pencarian, daftar favorit, metadata format/bahasa/waktu, pembuatan catatan (Rich Text/Markdown/Plain Text) dan file kode dengan nama unik, serta tombol impor.
- Aksi dokumen: Duplikat, Pindah proyek, Ekspor/Cetak, Hapus; tombol favorit; tombol Simpan dan shortcut Ctrl/Cmd+S; Ctrl/Cmd+F membuka cari/ganti.
- Halaman `File` (semua file aktif, filter format/pencarian, Sampah lokal dengan Pulihkan dan Hapus permanen berkonfirmasi), `Favorit`, dan `Terbaru`; tautan membuka dokumen di editor yang sesuai melalui `?doc=<id>`.
- Impor memvalidasi byte sebelum menulis: kosong, biner (NUL), UTF-8 tidak valid, terlalu besar, dan nama kosong ditolak tanpa menyentuh file asli atau database. File valid disimpan persis (tanpa normalisasi line ending/BOM).
- Ekspor: Markdown `.md`, HTML tersanitasi, teks polos `.txt`, file kode asli, dan cetak/PDF melalui dialog cetak. Nama file dibersihkan dari karakter tidak valid; file tak dikenal mempertahankan nama aslinya.
- Hapus aman memindahkan dokumen ke Sampah lokal (`deletedAt`), menyimpan konten, dapat dipulihkan; hapus permanen hanya untuk item Sampah dan wajib konfirmasi.

### 3.4 Responsif, mobile, aksesibilitas, keyboard

- Layout desktop (sidebar library/explorer di samping editor), tablet (panel via dialog), dan mobile (tombol "Dokumen"/"File" membuka dialog; toolbar membungkus; tanpa overflow horizontal).
- Mobile keyboard accessory bar (`role="toolbar"`, `aria-label="Bantuan keyboard editor"`): menyisipkan heading/tebal/miring/kode inline/tautan/daftar/blok kode (Markdown), tab (Plain Text), tab/`{}`/`()`/`;`/`=`/`""` (kode), plus undo/redo/cari; fokus editor dipertahankan saat tombol ditekan.
- Mode fokus menyembunyikan header/sidebar/footer; tombol "Keluar mode fokus" dan Escape tersedia; status direset saat unmount.
- Skip link dan landmark shell Stage 01 tetap; label ARIA untuk toolbar, dialog, tombol ikon, tab, status simpan, dan pemberitahuan; target sentuh minimal 40 px; dukungan `prefers-reduced-motion` tetap.
- Dialog (library, ekspor, pindah proyek, hapus, konfirmasi tutup) memakai Dialog Radix dengan focus trap dan Escape.

### 3.5 File utama yang ditambah/diubah

- Kontrak & data: `packages/contracts/src/{documents,preferences,contracts.test}.ts`, `packages/local-db/src/{repository,guest-migration,local-db.test}.ts`.
- Web editor baru: `apps/web/src/features/editors/{languages,markdown,rich-text,text-stats,recovery,import-export,search}.ts`, `{CodeMirrorEditor,FindReplaceBar,RichTextEditor,useEditorSession,DocumentLibrary,DocumentTabs,MobileAccessoryBar,EditorWorkspace}.tsx`, `apps/web/src/features/library/DocumentListPages.tsx`.
- Integrasi web: `apps/web/src/app/{router,AppShell}.tsx`, `features/home/HomePage.tsx`, `features/projects/ProjectsPage.tsx`, `features/settings/SettingsPage.tsx`, `stores/shell-store.ts`, `lib/query-keys.ts`, `styles/globals.css`, `apps/web/package.json`, `pnpm-lock.yaml`.
- Test: `apps/web/src/features/editors/editors.test.ts`, `apps/web/src/test/editors.test.tsx`, `apps/web/src/test/setup.ts`, `apps/web/e2e/editors.spec.ts`.

## 4. Hasil verifikasi aktual

### 4.1 Verifikasi lokal awal (sebelum commit)

Semua perintah di bawah ini dijalankan di workspace Freebuff pada base `09c11af` + perubahan Stage 02 yang saat itu belum di-commit.

| Perintah | Hasil |
|---|---|
| `pnpm lint` | Pass (0 error, 0 warning pada kode Stage 02; cache Turbo untuk paket tidak berubah) |
| `pnpm typecheck` | Pass (5 package) |
| `pnpm test` | Pass — 80 test Vitest: contracts 8, observability 5, local-db 13, api 15, web 39 (app 8, editor unit 23, editor RTL 8) |
| `pnpm build` dengan `VITE_API_BASE_URL=http://127.0.0.1:3001` | Pass — contracts, observability, local-db, api (tsup), web (Vite) |
| `pnpm --filter @tbd/web exec playwright test` (setelah build web dengan API URL) | Pass — 8/8 test Chromium headless: `e2e/app.spec.ts` 3 test Stage 01 + `e2e/editors.spec.ts` 5 test Stage 02 |
| Pemeriksaan visual (Playwright screenshot) | 4 tangkapan layar diperiksa: Markdown desktop terang (split + pratinjau), Code Editor desktop gelap, Rich Text mobile 390 px, Code Editor tablet 820 px; tata letak terbaca, toolbar membungkus, tanpa overflow horizontal yang terlihat |
| Dev server / preview | Vite dev server di port 3000 berjalan dan ditampilkan di panel preview Freebuff |
| GitHub Actions CI saat verifikasi lokal awal | Not Run untuk perubahan yang belum di-commit; CI Stage 01 saat itu Pass pada `e588a48` |
| Independent security review | Not Performed (bukan ruang lingkup Stage 02) |

Catatan lingkungan: setelah checkpoint VM, Chromium Playwright diinstal ulang lokal (`pnpm --filter @tbd/web exec playwright install chromium`) dan E2E memakai `LD_LIBRARY_PATH`/`FONTCONFIG_FILE` di `.tools/` (di-ignore Git). Tidak ada artefak workaround yang di-commit.

### 4.2 Bukti GitHub untuk Stage 02

| Item | Hasil |
|---|---|
| Commit sumber Stage 02 | `490a3d696fc3b45b14af72ea402a4af162bd71d3` — `Stage 02: implement local Notepad and Code Editor core`; di-push ke `docs/cross-document-audit-2026-12` |
| GitHub Actions CI Stage 02 | Pass — run `50452958441`, conclusion `success`; https://github.com/axvme/TBD/actions/runs/50452958441 |
| Laporan di root repositori | `STAGE_02_IMPLEMENTATION_REPORT.md` ditambahkan di commit `a769d2b`; laporan Stage 01 di root di commit `fb10c5e`; CI untuk kedua commit tersebut juga `success` (run `50455396760` dan `50455555245`) |
| `main` | Tidak diubah; tetap `a2b39f6d9bc7cfe87ffce295e4b178cc18e54d23` |
| Independent security review | Not Performed (bukan ruang lingkup Stage 02) |

### 4.3 Koreksi audit — print/PDF flow dan rekonsiliasi laporan

- **Akar masalah:** `printExportArtifact()` di `apps/web/src/features/editors/import-export.ts` memanggil `window.open("", "_blank", "noopener,noreferrer")`. Dengan flag `noopener`, browser mengembalikan `null` meski popup benar-benar terbuka. Fungsi lalu mengembalikan `false`, sehingga UI salah melaporkan popup diblokir.
- **Perbaikan:** popup dibuka dengan `window.open("", "_blank")`; tepat setelah itu `popup.opener = null` diset sebelum `document.open()`, `document.write()`, dan `document.close()`; fokus dan `print()` setelah 50 ms tetap. Popup yang benar-benar `null` mengembalikan `false`. Sanitasi HTML tidak diubah dan tidak ada skrip yang ditambahkan.
- **Test ditambah:** test unit sukses membuka popup, memeriksa urutan `opener-isolated` sebelum penulisan konten, memastikan HTML tersanitasi (tanpa `<script>`, tautan memakai `rel="noopener noreferrer nofollow"`), dan memastikan `print()` dipanggil setelah 50 ms. Test popup diblokir tetap ada; test ekspor tersanitasi yang sudah ada tetap lulus.
- **Verifikasi lokal koreksi (2026-12-19):** `pnpm lint` Pass; `pnpm typecheck` Pass (5 package); `pnpm test` Pass — 81 test Vitest (contracts 8, observability 5, local-db 13, api 15, web 40 = app 8 + editor unit 24 + editor RTL 8); `VITE_API_BASE_URL=http://127.0.0.1:3001 pnpm build` Pass; Playwright E2E Pass 8/8.
- **Commit dan CI koreksi:** commit koreksi `43b39287395a372f62dcb15d75f09bba8e64f4ad` (`Stage 02 audit correction: fix print popup and reconcile reports`), di-push ke `docs/cross-document-audit-2026-12`. GitHub Actions CI run `50457224130` conclusion `success` (https://github.com/axvme/TBD/actions/runs/50457224130).

### Cakupan test utama

### Cakupan test utama

- **Unit editor (`editors.test.ts`, 24 test)**: pemetaan semua ekstensi bahasa yang disetujui + filename khusus + bahasa tak dikenal + heuristik konten; ambang dokumen besar; render GFM (tabel, task list, highlight kode); sanitasi Markdown/HTML/Rich Text (script, event handler, img remote, `javascript:`, style berbahaya, link rel); ekspor Markdown/Rich Text; pencarian plain/case/regex, regex invalid, replacement `$` literal dan capture group, pencarian lintas segmen; statistik kata/karakter Unicode/waktu baca; line ending dan helper round-trip CRLF/CR/BOM; snapshot pemulihan (simpan/baca/hapus/JSON rusak/storage error/diff); impor persis (BOM, CRLF, Unicode), routing format, penolakan kosong/biner/UTF-8 invalid/terlalu besar, artefak ekspor, popup cetak sukses dengan isolasi opener dan konten tersanitasi, serta popup cetak diblokir.
- **Local DB (`local-db.test.ts`, 13 test)**: seluruh test Stage 01 tetap lulus + default field baru untuk baris lama; favorit, recent, `markDocumentOpened` tanpa menaikkan versi, duplikat judul unik, simpan preferensi editor; pindah proyek dan lepas proyek; soft delete/restore/hapus permanen/konflik; konten file tak dikenal (BOM/CRLF/emoji) dan dokumen besar 300.000+ karakter tetap utuh.
- **RTL editor (`editors.test.tsx`, 8 test)**: buka Markdown via `?doc=`, pratinjau tersanitasi, favorit, rename + indikator belum tersimpan + simpan; banner pemulihan (pulihkan/buang) tanpa menimpa diam-diam; buat Rich Text dan autosave; Code Editor menampilkan bahasa/status LSP/encoding dan mengganti bahasa; format tak dikenal; halaman File dengan filter dan buka dokumen; Sampah lokal (pulihkan, hapus permanen dengan konfirmasi).
- **E2E editor (`editors.spec.ts`, 5 test)**: Rich Text (toolbar tebal, rename, favorit, autosave, reload restore, tidak overflow); Markdown (mode tampilan, pratinjau aman, cari/ganti, status, unduh `.md` persis); Plain Text (proteksi tutup tab kotor, banner pemulihan setelah simulasi sesi terputus, hapus ke Sampah → pulihkan → hapus permanen); Code Editor (highlighting, go-to-line, ganti bahasa, cari/ganti, mode fokus + Escape, dua tab + navigasi panah, reload restore tab, impor file tak dikenal `data.xyz` dengan BOM/CRLF/emoji lalu ekspor byte-identik, edit tetap CRLF/BOM lalu ekspor byte-identik, tolak biner); mobile/tablet (dialog library/explorer, accessory bar Markdown/Plain/Code, tanpa overflow horizontal).
- **E2E Stage 01 (`app.spec.ts`, 3 test)**: tetap lulus tanpa perubahan kontrak UI yang tidak sengaja (guest draft + reload, tema, auth lokal + migrasi + logout).

## 5. Deferred / belum aktif (jujur)

| Item | Status | Alasan / prasyarat |
|---|---|---|
| E2EE / key lifecycle | Not implemented | Stage 03; konten lokal masih plaintext di IndexedDB |
| Cloud sync / offline queue engine | Not implemented | Stage 04 |
| Basic Collaboration | Not implemented | Stage 05 |
| Provider file operations (Drive/OneDrive/Dropbox/Nextcloud) | Not implemented | Stage 06 |
| AI Workspace / BYOK / consent plaintext | Not implemented | Stage 07; tidak ada konten dikirim ke AI |
| LSP / IntelliSense / diagnostics | Not implemented | Di luar acceptance Stage 02; UI menyatakan tidak aktif |
| Terminal, debugger, eksekusi kode, Git, extensions | Not implemented | Staged capabilities, bukan baseline Stage 02 |
| Pembuatan PDF langsung | Not implemented | Hanya dialog cetak browser (Simpan sebagai PDF) dengan label jujur |
| Google Sign-In, email delivery, PostgreSQL | Not configured / Not Verified | Sama seperti Stage 01; tidak diubah di Stage 02 |
| PWA manifest/service worker | Not implemented | Stage berikutnya |
| Commit/push Stage 02 | Done | Commit sumber `490a3d696fc3b45b14af72ea402a4af162bd71d3` di branch `docs/cross-document-audit-2026-12`; laporan root di `a769d2b`/`fb10c5e`. Tidak ada PR, merge, deploy, atau perubahan `main` |
| CI GitHub Actions untuk Stage 02 | Pass | Run `50452958441` pada commit `490a3d6` conclusion `success`; run laporan root `50455396760`/`50455555245` juga `success` |
| Independent security review | Not Performed | Wajib sebelum penerimaan Stage 03 |

## 6. Risiko dan catatan

- Konten tetap plaintext di IndexedDB perangkat sampai Stage 03; pengguna diingatkan untuk tidak menyimpan rahasia produksi.
- Preferensi editor (termasuk tab terbuka) disimpan per perangkat dengan key `"app"` seperti Stage 01, belum dipisah per scope akun; tab/active preference ditulis asinkron ke IndexedDB sehingga reload yang dilakukan seketika (< ratusan milidetik) setelah pindah tab dapat memulihkan tab aktif sebelumnya. E2E menunggu flush preferensi sebelum reload.
- PDF tidak dibuat sebagai file langsung; pengguna memakai dialog cetak browser. Popup yang diblokir ditampilkan sebagai error yang dapat ditindaklanjuti.
- Batas impor 2.000.000 byte (selaras batas konten kontrak) dan batas dokumen besar 500.000 karakter untuk menonaktifkan parser berat sementara.
- Bundle web bertambah karena Tiptap, CodeMirror, marked, highlight.js, dan DOMPurify; peringatan ukuran chunk Vite tetap ada dan belum ada code splitting route.
- Test E2E berjalan lokal di VM Freebuff. GitHub Actions CI untuk Stage 02 menjalankan lint, typecheck, test, dan build dan lulus; E2E bukan bagian dari workflow CI tersebut.
- Tidak ada klaim E2EE, sinkronisasi cloud, kolaborasi, provider file, LSP, terminal, debugger, eksekusi kode, atau AI.

## 7. Tindakan berikutnya

1. Assistant meninjau laporan ini, diff Stage 02, koreksi audit, dan bukti CI GitHub Actions.
2. Stage 03 (`STAGE_03_E2EE.md`) tetap dependency-gated; jangan mulai otomatis. Independent security review wajib sebelum penerimaan Stage 03. Tidak ada klaim E2EE, cloud sync, atau production readiness.
