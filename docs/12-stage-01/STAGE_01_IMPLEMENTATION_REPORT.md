# Stage 01 — Laporan Implementasi Fondasi Aplikasi dan Platform Local-First

- Tanggal eksekusi: 2026-12-19 (waktu proyek; sesi Freebuff 2026-12-18 UTC).
- Branch kerja: `docs/cross-document-audit-2026-12`.
- Base commit sebelum Stage 01: `aa2037aefd25d9fb76723a441a291dd7870a0793` (workspace Freebuff di-fast-forward ke tip ini sebelum menulis).
- Status: **Executed — awaiting assistant review**. Belum di-merge ke `main`, belum di-deploy, belum ada PR.

## 1. Ringkasan hasil

Fondasi aplikasi local-first sudah tersedia sebagai monorepo pnpm + Turborepo:

- `apps/web`: React 18 + Vite 5 + TypeScript strict, Tailwind CSS, Radix UI (Dialog, Tabs), TanStack Router/Query, Zustand, Dexie/IndexedDB.
- `apps/api`: Fastify 5 + TypeScript, cookie HttpOnly, CORS terbatas, security headers, validasi env Zod, skema PostgreSQL Drizzle (belum terkoneksi).
- `packages/contracts`: kontrak Zod/TypeScript netral vendor untuk dokumen, proyek, preferensi, status sinkronisasi, auth, provider adapter, dan error.
- `packages/local-db`: database Dexie berversi + migrasi v1→v2 + repository scoped + migrasi data tamu ke akun dengan deteksi konflik dan konfirmasi eksplisit.
- `packages/observability`: structured logger dengan redaksi token/secret/content.
- `.github/workflows/ci.yml`: workflow CI untuk lint, typecheck, test, build (belum dijalankan di GitHub Actions).
- `README.md`: bagian Development berisi perintah lokal.
- `.env.example`: contoh environment tanpa secret.

## 2. Keputusan teknis dalam batas baseline

- Versi Vite dikunci ke 5.4.x agar kompatibel dengan Vitest 2.x (menghindari duplikasi tipe Vite 5/6 di peer dependency). Baseline stack tidak berubah.
- Auth Stage 01 memakai `AuthEngine` + adapter repository **in-memory referensi** (`InMemoryAuthRepository`) untuk pengujian lokal. Skema Drizzle/PostgreSQL disiapkan dan dikompilasi, tetapi **belum dihubungkan atau diuji terhadap PostgreSQL**; tidak ada klaim persistensi produksi.
- Penyimpanan email default `DisabledEmailDelivery` (tidak mengirim email). `LocalDevMailbox` hanya aktif jika `AUTH_DEV_MAILBOX=true` pada non-production; environment validation menolak `AUTH_DEV_MAILBOX=true` di production. Endpoint `/api/dev/mailbox` hanya ada pada mode itu dan mengembalikan 404 jika nonaktif.
- Google Sign-In tidak aktif: adapter hanya melaporkan `not-configured`, endpoint `POST /api/auth/google` mengembalikan `501 GOOGLE_SIGN_IN_NOT_CONFIGURED`, tombol UI disabled dengan penjelasan. Tidak ada registrasi OAuth atau simulasi login provider.
- Local content disimpan plaintext di IndexedDB perangkat (bukan E2EE). Tidak ada upload konten ke server, sync, collaboration, external storage, atau AI provider. UI menampilkan status keterbatasan ini secara eksplisit.
- `CryptoProvider` belum diimplementasikan (sengaja ditunda ke Stage 03 setelah ADR dan independent security review).

## 3. Cakupan yang diimplementasikan

### 3.1 App shell, tema, dan aksesibilitas

- Shell responsive desktop/tablet/mobile: header, sidebar yang dapat diciutkan (tersimpan di preferensi), dialog navigasi seluler Radix (focus trap, Escape, tombol tutup berlabel), `<main id="main-content">`, skip link, footer status lokal.
- Navigasi: Beranda, Notepad, Code Editor, Proyek, File, Favorit, Terbaru, AI Workspace, Pengaturan. Fitur yang belum ada ditampilkan sebagai placeholder "Belum tersedia di Stage 01"; Proyek dan draf lokal dasar berfungsi.
- Tema dark/light/system berbasis design token UI/UX; preferensi disimpan di IndexedDB dan dipulihkan setelah reload. Menghormati `prefers-reduced-motion`.
- Status lokal yang jujur: `Tersimpan Lokal`, `Menyimpan…`, `Siap menyimpan lokal`, `Gagal menyimpan lokal`; koneksi online/offline terpisah; tidak pernah menampilkan "Synced" karena cloud sync belum ada.
- Tombol/tautan memiliki accessible name; target sentuh minimal 40px; dialog mobile menjadi layar penuh pada viewport sempit.

### 3.2 Local-first persistence

- Skema Dexie versi 1 (projects, documents, preferences, meta) dan versi 2 (tambah `ownerScope`, `syncQueue`, `migrationJournal`; upgrade mengisi `ownerScope="guest"` tanpa menghapus data).
- Repository CRUD dokumen/proyek/preferensi dengan validasi Zod, scope isolation (`guest` vs `account:<id>`), dan optimistic concurrency (`baseVersion` salah → `CONFLICT`, tidak menimpa diam-diam).
- Migrasi tamu→akun:
  - rencana read-only (`planGuestMigration`) menghitung data, ukuran, konflik (`same-id`, `duplicate-name`, `duplicate-title`), dan batas kapasitas;
  - tanpa `confirmed: true` dan resolusi per konflik, tidak ada penulisan;
  - pilihan resolusi: `keep-both`, `skip`, `overwrite-target` (butuh checkbox konfirmasi tambahan di UI);
  - salinan akun selalu mendapat ID baru sehingga data tamu asli tetap tersimpan;
  - semua penulisan dalam satu transaksi IndexedDB dengan verifikasi jumlah data; kegagalan rollback dan data lokal tetap ada;
  - jurnal migrasi dicatat tanpa isi dokumen.

### 3.3 Auth foundation (lokal, netral vendor)

- Kontrak `AuthService` di `@tbd/contracts`; implementasi klien `HttpAuthService` memakai cookie (`credentials: "include"`), bukan token di localStorage.
- API Fastify:
  - register, verifikasi email, kirim ulang verifikasi, login, logout, `GET /api/auth/me`, daftar sesi, cabut sesi milik sendiri, lupa password, reset password;
  - password di-hash dengan `scrypt` + salt acak dan dibandingkan timing-safe;
  - token sesi/verifikasi/reset acak 256-bit; hanya hash SHA-256 yang disimpan di server;
  - cookie `HttpOnly`, `SameSite=Lax`, `Secure` (default production mewajibkan `true`), expiry sesuai TTL;
  - lockout setelah 5 percobaan gagal (15 menit), pesan generik untuk mencegah enumerasi akun;
  - reset password mencabut semua sesi aktif;
  - CSRF defense-in-depth: SameSite + pengecekan `Origin` untuk request mutasi;
  - security headers: `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, CSP `default-src 'none'`, `Cache-Control: no-store`;
  - error handler tidak mengembalikan stack/internal detail; correlation ID aman.
- UI Pengaturan → Akun: tab Masuk/Daftar, penanganan error, daftar sesi, logout, tombol Google Sign-In disabled, ringkasan dan dialog migrasi data tamu dengan konflik.

### 3.4 Observability dan secret handling

- `.env.example` tanpa secret; hanya `VITE_*` yang masuk bundle browser dan didokumentasikan sebagai publik.
- Validasi env API (Zod) tidak mencetak nilai mentah saat gagal; production menolak dev mailbox dan cookie tidak aman.
- Logger terstruktur (`timestamp`, `level`, `module`, `event`, `correlationId`, `data`) meredaksi key sensitif (`password`, `token`, `apiKey`, `secret`, `privateKey`, `content`, `plaintext`, `email`, dll.) dan pola token (Bearer, JWT, `sk-`, `ghp_`, `AIza`, `xoxb-`, private key block, hash scrypt). Error tidak menyertakan stack secara default.
- Test memastikan isi dokumen, judul, password, token, dan email tidak masuk log.

### 3.5 Tooling, kualitas, CI

- TypeScript strict (`noUncheckedIndexedAccess`, `noUnusedLocals`, `verbatimModuleSyntax`, dll.) di semua package.
- ESLint 9 flat config + typescript-eslint + react-hooks; script `lint`, `typecheck`, `test`, `build`, `dev`, `test:e2e`.
- Vitest + React Testing Library + fake-indexeddb untuk unit/component/integration/migration/persistence/auth/redaction/responsive-logic.
- Playwright E2E untuk guest local persistence, responsive overflow desktop/tablet/mobile, navigasi mobile, tema, dan alur auth nyata ke Fastify lokal + migrasi + logout.
- `.github/workflows/ci.yml` menjalankan `lint`, `typecheck`, `test`, `build` pada push/PR. Workflow **belum dibuktikan berjalan di GitHub Actions**; perintah yang sama dijalankan lokal.

## 4. Hasil verifikasi aktual

Semua perintah dijalankan di workspace Freebuff pada base `aa2037a` + perubahan Stage 01.

| Perintah | Hasil |
|---|---|
| `pnpm install --frozen-lockfile` | Pass |
| `pnpm lint` | Pass (0 error) |
| `pnpm typecheck` | Pass (5 package) |
| `pnpm test` | Pass — 46 test Vitest: contracts 8, observability 5, local-db 10, api 15, web 8 |
| `pnpm build` | Pass — contracts, observability, local-db, api (tsup), web (Vite; bundle ~559 kB, peringatan ukuran chunk) |
| E2E (`pnpm --filter @tbd/web exec playwright test` setelah build web dengan `VITE_API_BASE_URL=http://127.0.0.1:3001`) | Pass — 3/3 test Chromium headless |
| CI GitHub Actions | Pass — GitHub Actions run #1 berhasil pada commit `e588a4848b2265f2259de680fe7adf3dac3bba94`; lint, typecheck, test, build seluruhnya sukses |

Cakupan test utama:

- `packages/contracts`: validasi dokumen/proyek/preferensi, status sync kanonik (menolak "Offline" sebagai status sync), auth input, payload error, capability Stage 01.
- `packages/local-db`: persistence setelah close/reopen, migrasi skema v1→v2, optimistic concurrency, isolasi scope, validasi input, migrasi tamu (konfirmasi wajib, konflik tanpa overwrite, keep-both, overwrite eksplisit, skip, kapasitas, rollback saat gagal).
- `packages/observability`: redaksi key bersarang, pola token, error tanpa stack, circular/deep value.
- `apps/api`: register/verifikasi/login/logout/me, atribut cookie (HttpOnly, SameSite, Secure saat dikonfigurasi), expiry sesi, lockout brute force, IDOR/cross-user session, reset password single-use + revoke sesi, email delivery nonaktif + dev mailbox tersembunyi, Google 501 + availability jujur, origin/CSRF, validasi input, security headers, log bebas secret/email.
- `apps/web`: shell/landmark/skip link, guest mode, simpan draf + persistence setelah close/reopen, validasi judul, navigasi desktop/mobile, tema persist, Google disabled, error login, registrasi dengan pesan pengiriman email jujur, login dengan adapter auth **TEST-ONLY** + sesi + migrasi konflik keep-both, logout.
- E2E: guest draft bertahan setelah reload, tidak ada overflow horizontal di 1280/820/360 px, skip link fokus pertama, dialog navigasi seluler, tema bertahan setelah reload, register/verify via API lokal + login UI nyata + sesi + migrasi + reload + logout.

### Catatan lingkungan E2E

Di VM Freebuff ini, Chromium headless Playwright memerlukan library sistem dan konfigurasi font lokal yang tidak tersedia secara default. Library diekstrak ke folder sementara `.tools/sysroot` (di-ignore Git) dan `LD_LIBRARY_PATH`/`FONTCONFIG_FILE` diarahkan ke sana hanya untuk sesi pengujian. Tidak ada file workaround yang di-commit. Di mesin developer/CI standar, gunakan `pnpm exec playwright install --with-deps chromium`.

## 5. Deferred / belum aktif (jujur)

| Item | Status | Alasan / prasyarat |
|---|---|---|
| Google Sign-In live | Not configured | Butuh registrasi OAuth client oleh Owner (O-2); tidak dilakukan di Stage 01 |
| Email delivery produksi (verifikasi/reset) | Not configured | Butuh penyedia email dan kredensial; kontrak + test lokal dengan test mailbox sudah ada |
| Persistensi akun PostgreSQL | Not connected / Not Verified | Skema Drizzle tersedia; adapter in-memory dipakai untuk Stage 01 |
| E2EE / key lifecycle | Not implemented | Dijadwalkan Stage 03 setelah ADR final dan independent security review |
| Cloud sync / offline queue engine | Not implemented | Stage 04; hanya kontrak `syncStatus`/`syncQueue` dan tabel Dexie |
| Collaboration | Not implemented | Stage 05 |
| External storage providers | Not implemented | Stage 06; hanya kontrak adapter |
| AI Workspace / BYOK | Not implemented | Stage 07; tidak ada konten dikirim ke AI |
| Admin Dashboard | Not implemented | Stage 08 |
| PWA manifest/service worker | Not implemented | Tidak termasuk kriteria acceptance Stage 01 yang diminta; tetap baseline arsitektur untuk stage berikutnya |
| CI workflow di GitHub Actions | Verified — Pass | Run #1 (`50413182248`) pada commit Stage 01; seluruh langkah install, lint, typecheck, test, build sukses |
| Independent security review | Not Performed | Wajib sebelum Stage 03 acceptance |

## 6. Risiko dan catatan

- Bundle web ~559 kB (di atas ambang peringatan Vite 500 kB). Belum ada route-level code splitting; dapat ditambahkan bersama editan Stage 02 tanpa mengubah arsitektur.
- API auth in-memory kehilangan akun/sesi saat proses API restart. Ini disengaja dan ditandai di UI; bukan adapter produksi.
- `LocalDevMailbox` menyimpan token di memori proses untuk pengujian lokal dan tidak menulis ke log. Jangan aktifkan di host bersama/publik.
- Konten lokal disimpan plaintext di IndexedDB (tanpa E2EE). Pengguna diberi peringatan di UI untuk tidak menyimpan rahasia produksi sampai Stage 03.
- Uji live provider, email nyata, OAuth, PostgreSQL, dan security review belum dilakukan; tidak ada klaim atas hal tersebut.
- Branch protection belum diubah (tetap keputusan Owner O-6).

## 7. Hasil review dan tindakan berikutnya

- Review assistant: **Accepted for Stage 01 foundation scope**, berdasarkan commit, laporan, dan CI GitHub Actions yang sukses. Penerimaan ini bukan production/security certification dan tidak mengubah status item deferred.
- CI GitHub Actions run #1 (`50413182248`) berhasil pada commit `e588a4848b2265f2259de680fe7adf3dac3bba94`; laporan lokal awal diperbarui agar sesuai bukti remote.
- Tidak ada corrective source-code change yang diperlukan untuk menutup Stage 01 sesuai acceptance scope-nya. Keterbatasan auth in-memory, plaintext local storage sebelum E2EE, dan seluruh integrasi deferred tetap wajib dipertahankan secara transparan.
- Berikutnya: siapkan prompt Stage 02 secara terpisah. Stage 02 tidak dimulai otomatis.
- Assistant menangani keputusan teknis rutin, pencarian kandidat independent security reviewer, token-broker design, dan persiapan branch-protection recommendation. Owner hanya diperlukan untuk tindakan eksternal terpisah seperti registrasi OAuth, persetujuan biaya/hosting, perubahan pengaturan GitHub yang memerlukan kewenangan Owner, merge, dan deployment.
