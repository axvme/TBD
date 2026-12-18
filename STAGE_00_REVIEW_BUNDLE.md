# Stage 00 Review Bundle

Dokumen ini berisi salinan konten lengkap seluruh artefak Stage 00 yang dibuat atau diperbarui pada workspace Freebuff (2026-12-18). Disusun untuk audit sebelum implementasi Stage 01.

Catatan: isi setiap bagian adalah salinan penuh dari file aslinya; tidak ada ringkasan. Semua file asli tetap ada dan perubahan belum di-commit.

## Daftar Isi

1. `docs/11-stage-00/README.md`
2. `docs/11-stage-00/01-REPOSITORY_ENVIRONMENT_VALIDATION.md`
3. `docs/11-stage-00/02-DEPENDENCY_MAP_AND_RISK_REGISTER.md`
4. `docs/11-stage-00/03-ADR_DRAFTS.md`
5. `docs/11-stage-00/04-DEV_AI_FREE_TIER_FEASIBILITY.md`
6. `docs/11-stage-00/05-PROVIDER_CAPABILITY_MATRIX.md`
7. `docs/11-stage-00/06-STAGE_IMPLEMENTATION_PLAN.md`
8. `docs/08-checkpoints/PROJECT_STATE.md`
9. `docs/08-checkpoints/NEXT_TASK.md`
10. `docs/08-checkpoints/TASK_LOG.md`
11. `docs/08-checkpoints/CHANGELOG.md`
12. `docs/08-checkpoints/HANDOFF.md`
13. `docs/PROJECT_INDEX.md`

---

## docs/11-stage-00/README.md

# Stage 00 Artifacts — Validasi, Keputusan, dan Rencana Implementasi

Status: Draft planning artifacts produced by Stage 00 execution (2026-12-18).
Bukan baseline implementasi; tidak ada source code, dependency, atau runtime config yang diubah.

| # | Artefak | Isi |
|---|---|---|
| 1 | [01-REPOSITORY_ENVIRONMENT_VALIDATION.md](01-REPOSITORY_ENVIRONMENT_VALIDATION.md) | Bukti repository/Git, inventaris tree, kemampuan Freebuff (Verified/Observed/Inferred/Unknown) |
| 2 | [02-DEPENDENCY_MAP_AND_RISK_REGISTER.md](02-DEPENDENCY_MAP_AND_RISK_REGISTER.md) | Dependency map modul MVP, blocker, dan risk register |
| 3 | [03-ADR_DRAFTS.md](03-ADR_DRAFTS.md) | Draft ADR: E2EE, identitas, sync, provider, AI boundary, independent review |
| 4 | [04-DEV_AI_FREE_TIER_FEASIBILITY.md](04-DEV_AI_FREE_TIER_FEASIBILITY.md) | Kelayakan Development AI/development infrastructure Rp0 dan batas Freebuff |
| 5 | [05-PROVIDER_CAPABILITY_MATRIX.md](05-PROVIDER_CAPABILITY_MATRIX.md) | Matrix kemampuan Google Drive, OneDrive, Dropbox, Nextcloud untuk dua storage mode |
| 6 | [06-STAGE_IMPLEMENTATION_PLAN.md](06-STAGE_IMPLEMENTATION_PLAN.md) | Urutan stage, dependency, acceptance gate, verification strategy, rekomendasi Stage 01 |

Sumber utama: dokumen kanonis di `docs/` (tidak diulang di sini), hasil perintah nyata di workspace Freebuff, dan dokumentasi resmi provider (URL dicantumkan). Status bukti: **Verified**, **Observed**, **Inferred**, **Unknown / Not Verified**, **Blocked**.

Pertanyaan Owner yang masih terbuka dirangkum di `06-STAGE_IMPLEMENTATION_PLAN.md` bagian Owner Decisions dan di `docs/08-checkpoints/HANDOFF.md`.


---

## docs/11-stage-00/01-REPOSITORY_ENVIRONMENT_VALIDATION.md

# 01 — Repository and Environment Validation Report

- Tanggal: 2026-12-18
- Stage: 00
- Status: Verified untuk fakta repository Freebuff; aplikasi tidak tersedia.

## 1. Repository dan Git (Verified)

| Item | Hasil | Sumber |
|---|---|---|
| Repository | `axvme/TBD` | `git remote -v` |
| Remote | `origin https://github.com/axvme/TBD.git` (fetch/push) | `git remote -v` |
| Branch workspace Freebuff | `freebuff/fb99e7f3639d9bba1c387a5f` | `git status`, `git branch -a` |
| HEAD aktual | `ad696c723eb48327d914a41d67ed89df674b1947` | `git rev-parse HEAD` |
| Commit terakhir | `ad696c7 Remove remaining redundant stage approval gates` | `git log --oneline -10` |
| Working tree | Bersih (`nothing to commit, working tree clean`) | `git status` |
| Branch remote (Verified) | `docs/cross-document-audit-2026-12` = `ad696c7` (sama dengan HEAD); `main` = `a2b39f6`; `docs/cross-document-audit-2026-12-18` = `a2b39f6` | `git ls-remote --heads origin` |
| Branch `main` disentuh? | Tidak. Tidak ada checkout/commit/push. | — |

**Catatan branch (Observed):** branch yang disediakan Freebuff untuk chat ini bernama `freebuff/fb99e7f3639d9bba1c387a5f`, dengan HEAD identik dengan tip remote `docs/cross-document-audit-2026-12` (`ad696c7`). Ref lokal `docs/cross-document-audit-2026-12` tidak ada di workspace. Sesuai aturan lingkungan Freebuff, pekerjaan dilakukan di folder/branch chat ini dan tidak memindahkan branch. Tidak ada commit, push, PR, atau merge pada Stage 00.

**Perubahan belum di-commit:** tidak ada sebelum Stage 00. File yang dibuat Stage 00 hanya dokumen di `docs/11-stage-00/` dan pembaruan checkpoint/indeks; tidak ada file pengguna lain yang ditimpa.

## 2. Inventaris Tree (Verified)

Total 47 file terlacak sebelum Stage 00 (dari `git ls-tree -r --name-only HEAD` dan `glob`):

- Dokumentasi: `README.md`, `FILE_URLS.txt`, `docs/**` (Product Vision 2460 baris, PRD 1931, Technical Architecture 1310, UI/UX 1442, Master Prompt 1119, stage prompts 00–08, AI skills, QA/security/acceptance, checkpoints, release docs, audit).
- Workflow: `.github/workflows/list-urls.yml` dan `README.md` — hanya membuat daftar URL dan artifact; **bukan** CI build/test. Trigger hanya push ke `main` atau `workflow_dispatch`; permissions `contents: read`.
- File non-Markdown: hanya `.github/workflows/list-urls.yml` dan `FILE_URLS.txt`.

| Kategori | Status |
|---|---|
| Application source code | **Tidak ada** (Verified) |
| Package manifests / lockfiles | **Tidak ada** (Verified; tidak ada `package.json`, `pnpm-workspace.yaml`, lockfile) |
| Scripts / dependencies / env template | **Tidak ada** (Verified) |
| Database schema / migrations | **Tidak ada** (Verified) |
| Test suites / test commands | **Tidak ada** (Verified) |
| CI build/lint/typecheck/test | **Tidak ada** (Verified; hanya workflow daftar URL) |
| Secrets | Tidak ada file secret/env di tree. Tidak ada nilai secret yang diakses atau ditulis. |

Kesimpulan: repository tetap **documentation-first/greenfield**. Tidak ada build, test, lint, atau typecheck yang dapat dijalankan.

## 3. Perintah yang Dijalankan

| Command | Alasan | Hasil |
|---|---|---|
| `git status`; `git branch -a`; `git rev-parse HEAD`; `git log --oneline -10`; `git remote -v`; `git show-ref`; `git ls-tree -r --name-only HEAD` | Verifikasi branch, HEAD, remote, tree | Sukses; lihat tabel |
| `git ls-remote --heads origin` | Verifikasi HEAD remote `docs/cross-document-audit-2026-12` dan `main` tanpa fetch/write | Sukses; `docs/...` = `ad696c7`, `main` = `a2b39f6` |
| `node -v`; `npm -v`; `python3 --version`; `git --version` | Cek runtime tersedia | Node `v24.22.1`, npm `11.19.1`, Python `3.12.3`, git `2.43.0` |
| `curl -sS -m 8 -o /dev/null -w "%{http_code}"` ke `https://api.github.com` dan `https://registry.npmjs.org` | Cek akses jaringan | `200` (github), `200` (npm) |
| `env \| cut -d= -f1 \| sort` | Cek nama environment variable tanpa nilai | Hanya variabel shell dasar (`HOME`, `LANG`, `PATH`, `PWD`, `SHELL`, `USER`, dll.); tidak ada project secret/env |
| `wc -l` dokumen; `grep` heading; `find` file non-Markdown | Inventaris ukuran dokumen dan file non-dokumen | Sukses; lihat Bagian 2 |

**Not Run:** `pnpm install`, `npm install`, build, lint, typecheck, unit/integration/E2E test, CI workflow, dependency audit — tidak ada manifest/script/test di repository. Tidak ada OAuth/API provider nyata, tidak ada independent security review, tidak ada commit/push/PR.

## 4. Kemampuan Freebuff (Observed di sesi ini)

| Kemampuan | Status | Bukti |
|---|---|---|
| Akses repository & baca file | Verified | Workspace berisi tree repo; `read_files`/`code_search`/`glob` berhasil |
| Tulis file & diff | Verified | `write_file`/`str_replace` tersedia dan dipakai untuk artefak Stage 00; review diff via `git diff`/`git status` |
| Pemilihan/retensi branch | Observed (terbatas) | Freebuff menetapkan branch chat `freebuff/<id>`; HEAD sama dengan `docs/cross-document-audit-2026-12`; ganti branch manual tidak dilakukan |
| Terminal | Verified | Bash sinkron, `cwd` = folder chat; timeout perintah maksimum 600 detik; proses panjang dapat dijalankan di background dengan log |
| Node/npm/Python/git | Verified | Versi di atas |
| Jaringan | Observed | `api.github.com` dan `registry.npmjs.org` mengembalikan 200; domain lain (provider API, layanan lain) Unknown |
| Environment variables / secrets | Unknown / Not Verified | Tidak ada project secret di environment sesi ini. Platform menyediakan mekanisme Settings → Project settings → Secrets (dari instruksi platform), tetapi injeksi nilai belum terverifikasi. Nilai secret tidak dibaca/ditulis |
| Menjalankan build/test & menyimpan hasil | Unknown / Not Verified | Tool terminal ada; tidak ada proyek untuk diuji. File di `/workspace` persisten; checkpoint tidak menyimpan `node_modules`, build output, atau cache |
| Commit / PR | Not Run (dilarang di Stage 00) | Tool `cloud_git` tersedia untuk fetch/pull/push; belum diuji. Pembuatan PR: Unknown / Not Verified |
| Prioritas model, kuota free tier, ukuran konteks, dan batas waktu sesi | Unknown / Not Verified | Tidak dapat diukur dari dalam sesi; tidak diasumsikan dan tidak disarankan upgrade berbayar |

## 5. Batas dan Risiko Lingkungan

- Tidak ada bukti bahwa Freebuff free tier cukup untuk seluruh Stage 01–08; konsumsi kuota harus dipantau per stage oleh Owner.
- Repo `main` dan branch kerja dilaporkan tanpa branch protection (audit sebelumnya, Observed). Stage 00 tidak mengubah konfigurasi GitHub.
- Workflow CI build/test belum ada; Stage 01 dapat menambahkannya jika lingkungan mendukung (tanpa paid minutes di luar free tier).


---

## docs/11-stage-00/02-DEPENDENCY_MAP_AND_RISK_REGISTER.md

# 02 — MVP Dependency Map, Blocker, dan Risk Register

Sumber: PRD §10–§12, §25; Technical Architecture §5–§7, §10–§11, §14–§19, Appendix C/D; stage prompts; QA docs.

## 1. Dependency Graph (ringkas)

```
Stage 00 (validasi & draft ADR) [DONE: artifacts ini]
   │
   ▼
Stage 01 Platform + local-first (shell, TS, contracts, IndexedDB/Dexie, auth foundation, guest mode)
   ├──────────────► Stage 02 Notepad + Code Editor core (lokal, tanpa AI)
   │                    │
   ▼                    ▼
Stage 03 E2EE + key lifecycle ◄── ADR kripto + INDEPENDENT SECURITY REVIEW (gate)
   ├──────────────► Stage 04 Encrypted sync + offline queue + conflict + backup/restore
   │                    │
   │                    ▼
   │                Stage 05 Basic Collaboration (invite, Viewer/Editor, revoke, key rotation)
   ├──────────────► Stage 06 External Storage (4 provider × 2 mode; butuh OAuth app registration Owner)
   ├──────────────► Stage 07 AI Workspace (consent boundary, Built-in AI/BYOK, provider adapters)
   ▼
Stage 08 Basic Admin Dashboard + integrated QA + release readiness
   (butuh core MVP, deployment target, reviewer, dan biaya operasional yang disetujui)

Paralel non-implementasi (persiapan): evaluasi ADR kripto, reviewer independen, akun developer/OAuth provider, kandidat hosting free tier.
```

Aturan keras:
- Konten plaintext tidak boleh menuju cloud persistence, cloud sync, atau Encrypted Workspace Storage sebelum E2EE + key lifecycle + gate review tersedia.
- Auth bukan pengganti E2EE.
- AI Workspace tidak boleh mengirim plaintext E2EE tanpa consent eksplisit per request/scope.
- Advanced capabilities (terminal/runtime sandbox, debugger, Git integration, extension marketplace, advanced LSP, presence/co-editing) **bukan** acceptance baseline Stage 02.

## 2. Modul MVP dan Dependency

| Modul | Stage | Depends on | Bukti acceptance |
|---|---|---|---|
| App shell, modular boundary, strict TS, env validation, safe logging | 01 | Stage 00 | Build reproducible, lint/typecheck/test lulus |
| Auth/account lifecycle (email, Google Sign-In, reset, sessions, guest migration) | 01 (foundation) | Auth ADR, OAuth client (Owner action) | Auth/session/isolation tests T01 |
| Local-first persistence (IndexedDB/Dexie, versioning, migrations, contracts) | 01 | — | Reload/restart persistence, migration tests |
| Notepad (Rich Text/Markdown/Plain Text) + Code Editor core | 02 | Stage 01 | Editor, persistence, import/export, recovery tests |
| E2EE semua konten + key lifecycle | 03 | Stage 01/02, crypto ADR, **independent review** | SEC-01..09, T02–T04 |
| Encrypted cross-device sync, offline queue, conflict, backup/restore | 04 | Stage 03 + sync ADR | SEC-20..22, T06–T08, T19 |
| Basic Collaboration | 05 | Stage 03, 04 + collab contract | SEC-15..19, T09–T11 |
| External storage 4 provider × 2 mode | 06 | Stage 03, provider ADR, OAuth app registration | T12–T16 live (bukan mock) |
| AI Workspace + Built-in AI/BYOK + consent | 07 | Stage 03 boundary, AI ADR | SEC-10..14, T17–T18 |
| Basic Admin Dashboard + QA + release readiness | 08 | Stage 01–07, deployment/infra decisions | T20–T21, release checklist |

## 3. Blocker Register

| ID | Blocker | Dampak | Pemilik / aksi | Status |
|---|---|---|---|---|
| B-01 | Tidak ada source/package/build/test di repository | Tidak ada basis implementasi; setiap stage mulai dari greenfield | Stage 01 | Open (expected greenfield) |
| B-02 | Crypto protocol/library ADR belum difinalisasi | Stage 03 tidak boleh mulai | Draft di `03-ADR_DRAFTS.md`; perlu review spesialis | Open |
| B-03 | Independent security review belum tersedia (orang/organisasi + biaya) | Gate acceptance Stage 03 dan release | **Keputusan Owner** | Open |
| B-04 | OAuth app registration/provider developer account belum ada | Live test Stage 06 tidak mungkin | **Keputusan/aksi Owner** di Stage 06 | Open |
| B-05 | Nextcloud OAuth butuh confidential client + client secret (tanpa PKCE) | Butuh backend token broker; bukan PWA murni tanpa server | ADR-0005; Stage 01/06 backend contract | Open (desain tersedia) |
| B-06 | Google offline refresh token + verification untuk scope sensitif/restricted | Butuh backend token exchange; scope `drive` restricted butuh verifikasi/CASA | ADR-0005; pilih scope minimal; **Owner** untuk verifikasi publik | Open |
| B-07 | Sumber pembiayaan/operasional product infrastructure dan hosting belum dipilih | Stage 04/06/08 butuh target environment | **Keputusan Owner** sebelum Stage 04/08 | Open |
| B-08 | Tidak ada CI build/test dan branch protection | Regresi/penulisan tak sengaja | Stage 01 menambah CI; **Owner/assistant** mengaktifkan branch protection | Open |
| B-09 | Freebuff free-tier kuota/batas konteks/model belum diketahui | Risiko eksekusi stage panjang | Pantau per stage; pecah task; tidak pakai paid fallback | Unknown |

## 4. Risk Register

| ID | Risiko | Prob. | Dampak | Mitigasi |
|---|---|---|---|---|
| R-01 | Plaintext/key bocor ke server, provider, log, atau telemetry | Medium | Critical | Threat model, ciphertext inspection SEC-01/08, review independen, redaksi log, larangan plaintext path |
| R-02 | Kehilangan data karena recovery key hilang atau key lifecycle salah | Medium | Critical | Recovery UX eksplisit + peringatan ireversibilitas, backup/restore test, tanpa backdoor Admin |
| R-03 | Silent overwrite/konflik sync | Medium | Critical | Operation ID stabil, idempotent retry, version check, no LWW, keep-both/compare |
| R-04 | Pengguna mengira E2EE melindungi seluruh external drive | Medium | High | UI distinction dua mode, disclosure eksplisit, test SEC-25 |
| R-05 | Nextcloud CORS/quota/version berbeda per instance | High | Medium | Capability discovery, test terhadap instance nyata, dokumentasi limitation |
| R-06 | Google verification/CASA dan Dropbox review memakan waktu | Medium | High | Pilih scope minimal (`drive.appdata`/`drive.file`), mulai proses lebih awal, jangan klaim sebelum lolos |
| R-07 | Ketergantungan vendor (DB/hosting/AI provider) | Medium | Medium | Adapter & format standar, PostgreSQL/IndexedDB, env-based config |
| R-08 | XSS/CSP pada PWA melemahkan proteksi kunci lokal | Medium | Critical | CSP ketat, sanitasi rich text, Tiptap schema, tidak menyimpan key mentah terekspos, SEC app tests |
| R-09 | Batas free tier/kuota Freebuff atau hosting menghambat stage | Medium | Medium | Pekerjaan bertahap, handoff ringkas, evaluasi alternatif gratis; tidak aktifkan paid tanpa persetujuan |
| R-10 | AI mengirim plaintext tanpa izin / retry / fallback | Medium | Critical | Consent per request, no background decrypt, network payload test SEC-10..14 |
| R-11 | Ketidaksesuaian dokumentasi vs implementasi | Medium | Medium | Checkpoint berbasis bukti, status Tested/Verified terpisah |
| R-12 | Tidak ada independent review yang benar-benar independen (self-review dianggap cukup) | Medium | High | Definisi independensi di ADR-0007; self-review tidak dihitung |


---

## docs/11-stage-00/03-ADR_DRAFTS.md

# 03 — Draft ADR / Technical Decision Records (Stage 00)

Semua ADR di bawah berstatus **Draft — belum disetujui, belum ditinjau secara independen**. Tidak ada algoritma kriptografi baru yang dirancang. Tidak ada klaim keamanan. Keputusan kriptografi final harus ditinjau spesialis (ADR-0007) sebelum Stage 03 acceptance.

Format ringkas: Konteks → Opsi → Rekomendasi → Asumsi → Pertanyaan Owner / review.

---

## ADR-0001 — E2EE Protocol Boundary dan Crypto Library

- **Konteks:** E2EE wajib untuk seluruh konten workspace (PRD §25, Architecture §15.8, §19). Plaintext hanya di perangkat berwenang; server hanya ciphertext + metadata minimum.
- **Opsi library (perlu dievaluasi/ditinjau):**
  - A. `libsodium-wrappers-sumo` (WASM): XChaCha20-Poly1305, Argon2id, sealed boxes, kurva `crypto_kx`/`crypto_box`; API tinggi, teraudit luas, ukuran WASM lebih besar.
  - B. WebCrypto native (AES-256-GCM, HKDF, P-256/Ed25519 terbatas tergantung browser): tanpa dependensi, tetapi penggunaannya harus dirangkai sendiri (format envelope, nonce, versioning) → lebih mudah salah.
  - C. `@noble/ciphers`/`@noble/hashes` (pure JS, teraudit, ringan): kontrol penuh, kecepatan lebih rendah untuk data besar.
  - D. TweetNaCl.js: minimal, tetapi kurang fitur modern (mis. XChaCha, Argon2) dan API lama.
- **Rekomendasi:** Gunakan library terpelihara yang sudah teraudit (A atau C; A dipilih bila ukuran bundle dapat diterima), dibungkus antarmuka internal `CryptoProvider` dengan version tag envelope. Jangan merancang algoritma/format primitif sendiri. Kombinasi primitif spesifik (AEAD, KDF, wrapping) dan format envelope final ditetapkan di Stage 03 **setelah** review independen.
- **Asumsi:** Browser target mendukung WASM dan WebCrypto; PWA tanpa server-side decryption pada jalur normal.
- **Review wajib:** pemilihan primitif, parameter KDF, nonce randomness/uniqueness, authenticated context (AAD), versioning, algorithm agility.
- **Pertanyaan Owner:** tidak ada keputusan Owner yang diperlukan sekarang; review spesialis diperlukan sebelum implementasi.

## ADR-0002 — Key Lifecycle, Device Enrollment, Recovery, Revocation, Rotation

- **Konteks:** Architecture §15.8 dan PRD §25 mewajibkan key lifecycle lengkap tanpa backdoor Admin.
- **Opsi model identitas kunci (evaluasi):**
  - A. Per-device key pair + key wrapping ke public key perangkat terotorisasi; enrollment perangkat baru memerlukan persetujuan perangkat lama atau material recovery.
  - B. Single account master key yang di-derive dari passphrase/recovery key dan dibungkus per perangkat.
  - C. Kombinasi: account identity key + per-device keys + per-resource content keys (envelope).
- **Rekomendasi (draft):** C. Setiap resource (dokumen/workspace/project) memiliki content key unik; content key dibungkus (envelope) untuk setiap perangkat/collaborator berwenang. Recovery menggunakan recovery key yang hanya dipegang pengguna (ditampilkan sekali + opsional file backup terenkripsi). Rotasi content key untuk konten mendatang setelah revocation; rotasi device key saat revocation perangkat. Kehilangan semua recovery material = data tidak dapat dipulihkan; tidak ada backdoor Owner/Admin.
- **Asumsi:** Server menyimpan encrypted key envelopes + metadata minimum (device ID/label, status, waktu); tidak pernah menerima private key/content key plaintext.
- **Pertanyaan Owner:** kebijakan retensi envelope perangkat yang di-revoke dan apakah recovery key opsional/ekspor file didukung (default: ya, opsional).

## ADR-0003 — Identity, Authentication, dan Account/Device Recovery

- **Konteks:** PRD §11.2: email/password, verifikasi email, Google Sign-In, reset password, sesi/perangkat, hapus akun. Architecture §6: guest/local mode, cookie HttpOnly/Secure/SameSite, hindari long-lived bearer token di localStorage.
- **Opsi auth backend:** (1) implementasi sendiri di Fastify/PostgreSQL; (2) managed auth free tier yang mendukung email + Google; (3) hybrid.
- **Rekomendasi (draft):** Pertahankan kontrak `AuthService` netral-vendor; Stage 01 memilih implementasi paling sederhana yang dapat diuji lokal dan gratis (mis. sesi server-side dengan cookie + adapter Google OIDC). Keputusan managed provider ditunda sampai evaluasi free-tier/privasi di Stage 01. Account recovery (password reset) terpisah dari E2EE recovery key — reset password tidak boleh memulihkan akses ke konten terenkripsi tanpa recovery material.
- **Asumsi:** "Google Sign-In" memerlukan OAuth client (tindakan Owner, lihat B-04).
- **Pertanyaan Owner:** apakah boleh memakai managed auth free tier (jika ada) atau wajib self-hosted? Rekomendasi: self-hosted/sederhana dulu, tanpa biaya.

## ADR-0004 — Local-First Data Model, Sync Protocol, Idempotency, Versioning, Conflict

- **Konteks:** Architecture §5, §7, §14.4; PRD §10.5.
- **Opsi model data lokal:** IndexedDB + Dexie (baseline stack); store terpisah untuk entities, operations queue, key envelopes, metadata.
- **Opsi sinkronisasi:** (A) operation log + server acknowledgement + optimistic concurrency (baseline); (B) CRDT (mis. Yjs) untuk semua konten — tidak direkomendasikan untuk MVP (kompleksitas, bukan syarat).
- **Rekomendasi (draft):** A. Setiap mutasi lokal membuat operasi dengan `operation_id` (UUIDv7/ULID), `entity_id`, `base_version`, payload ciphertext, status. Retry idempoten (server dedupe berdasarkan operation_id). Server menolak stale base version dengan `Conflict`; klien menyimpan kedua versi sampai resolusi eksplisit (compare/keep-both/reviewed merge untuk format yang didukung). Status kanonis: Saved Locally, Saving, Pending Sync, Syncing, Synced, Sync Error, Conflict Detected; Offline terpisah. `Synced` hanya setelah acknowledgement remote. Realtime transport (SSE/WebSocket) hanya notifikasi, bukan bukti konsistensi.
- **Asumsi:** IndexedDB persisten; sync queue tidak dihapus sebelum acknowledgement.
- **Pertanyaan Owner:** tidak ada; detail kontrak dibuktikan di Stage 04.

## ADR-0005 — Provider Adapter Contracts, OAuth, Metadata, dan Dua Storage Modes

- **Konteks:** PRD §10.4, §25; Architecture §7.6; riset provider di `05-PROVIDER_CAPABILITY_MATRIX.md`.
- **Kontrak adapter (netral vendor):** `list`, `getMetadata`, `download`, `upload` (simple/resumable), `update`, `delete`, `changes(cursor)`, `capabilities`, `connect/refresh/revoke`. Capability discovery wajib; operasi tidak didukung tidak ditawarkan.
- **Opsi penanganan OAuth:** (A) browser-only PKCE untuk semua provider; (B) minimal backend token broker untuk provider yang memerlukan confidential client/refresh token, dengan PKCE untuk yang mendukung.
- **Rekomendasi (draft):** B. Fakta: Nextcloud OAuth hanya confidential client (tanpa PKCE) sehingga butuh secret di backend; Google offline refresh token dirancang untuk ditukar di backend. Backend Fastify sudah bagian arsitektur, jadi tambahkan modul token broker minimal (menyimpan refresh token terenkripsi, scope minimum, endpoint revoke). Microsoft dan Dropbox mendukung PKCE public client.
- **Metadata exposure:** provider selalu melihat nama file/path, ukuran, timestamp, MIME/ID di kedua mode. Pada mode Encrypted Workspace Storage, nama file dapat di-obfuscate (mis. ID acak) dan konten ciphertext; provider tetap melihat ukuran dan waktu. UI harus mengungkapkan hal ini.
- **Dua mode (dipisah di domain, UI, test):**
  - A. Encrypted Workspace Storage: ciphertext di klien sebelum upload; kunci tidak pernah ke provider; default scope minimal (`drive.appdata`/`drive.file`, `Files.ReadWrite.AppFolder`, Dropbox App Folder, subfolder Nextcloud — subfolder bukan isolasi yang ditegakkan provider).
  - B. General External File Access: file pengguna dapat plaintext di provider; butuh scope lebih luas + peringatan eksplisit + consent; Google scope `drive` restricted → verifikasi/CASA; Dropbox Full Dropbox → review production.
- **Asumsi:** Tidak ada live test di Stage 00; semua pernyataan provider adalah fakta dokumentasi atau belum terverifikasi.
- **Pertanyaan Owner:** (1) setujui backend token broker minimal? (2) setujui penggunaan scope minimum lebih dulu dan scope luas opsional dengan consent untuk mode B? Rekomendasi: ya untuk keduanya.

## ADR-0006 — AI Plaintext Boundary, Per-Request Consent, Data Minimization, Logging/Retry

- **Konteks:** PRD §9, §12.4, §25; Architecture §10–§11, §15.8; UI/UX §20.2.
- **Rekomendasi (draft):** AI Orchestrator meminta consent eksplisit sebelum dekripsi/transmisi plaintext dari konten E2EE. Consent menampilkan resource/scope, provider, model, purpose, jalur (Built-in AI vs BYOK), dan implikasi privasi. Default scope minimal (hanya resource terpilih). Scope/recipient/purpose berubah (retry, fallback, tambah konteks) → consent baru. Tidak ada background decryption, plaintext logging/indexing/retry/fallback. Request yang gagal/dibatalkan tidak menyimpan plaintext. BYOK key tidak pernah menjadi bagian context. Built-in AI OFF tidak memengaruhi BYOK; BYOK OFF tidak fallback ke Built-in AI.
- **Vault BYOK:** opsi server-side encrypted at rest dengan envelope terpisah vs direct client call. Rekomendasi awal: simpan key terenkripsi di server dengan kontrol akses ketat dan tidak pernah dikembalikan utuh/ke log; finalisasi setelah PoC keamanan Stage 07. Target: Owner/Admin tidak punya UI/permission untuk membaca key.
- **Asumsi:** Provider AI retention/training policy harus ditampilkan apa adanya; jika tidak diketahui, tulis "tidak diketahui".
- **Pertanyaan Owner:** apakah Built-in AI aktif saat MVP atau boleh OFF (architecture mengizinkan OFF)? Rekomendasi: boleh OFF.

## ADR-0007 — Independent Security Review: Scope, Independence, Evidence, Timing, Gate

- **Konteks:** PRD/Acceptance Criteria/QA mewajibkan independent review; AI self-review bukan independent review.
- **Independensi (kriteria):** reviewer adalah pihak yang tidak menulis/mendesain kode atau ADR kripto yang direview; tidak dikendalikan model/coding agent yang sama; tidak berdasarkan prompt review AI.
- **Scope minimum:** threat model, E2EE protocol & envelope format, key lifecycle (enrollment, recovery, revocation, rotation), sync/conflict integrity, collaboration permission/key envelope, AI plaintext consent boundary, metadata inventory, ciphertext inspection (DB/object storage/log/backup), provider upload payloads, PWA/XSS/CSP & local key protection.
- **Evidence:** laporan tertulis bertanggal/versi, commit yang direview, temuan ber-severity, status remediasi, retest.
- **Timing/gate:** draft ADR kripto (ADR-0001/0002/0004) ditinjau **sebelum** Stage 03 acceptance dan sebelum Stage 04; implementasi Stage 03 diuji terhadap temuan; blocker/critical harus selesai sebelum acceptance. Review dapat dilakukan bertahap (desain lalu implementasi).
- **Pertanyaan Owner:** siapa reviewer independen dan bagaimana biayanya ditanggung (anggota komunitas/auditor eksternal/organisasi)? Bila biaya > Rp0, perlu persetujuan Owner. Tidak ada rekomendasi berbayar otomatis.


---

## docs/11-stage-00/04-DEV_AI_FREE_TIER_FEASIBILITY.md

# 04 — Development AI / Free-Tier Feasibility Report

Tanggal: 2026-12-18. Basis: bukti sesi Freebuff (lihat `01-...md`) dan kebijakan biaya kanonis (Master Prompt §5–§7, PROJECT_INDEX §9).

## 1. Tiga Kategori Biaya (dipisah)

| Kategori | Target biaya | Status Stage 00 |
|---|---|---|
| Development AI & development infrastructure | **Rp0**; opsi gratis diprioritaskan; tidak ada paid fallback | Dipatuhi. Stage 00 hanya memakai sesi Freebuff free tier dan akses jaringan gratis |
| Product AI (Built-in AI Owner / BYOK pengguna) | Boleh gratis atau berbayar, transparan, consent eksplisit, tanpa tagihan/fallback otomatis | Dirancang (ADR-0006); tidak diaktifkan |
| Product operational infrastructure | Dievaluasi terpisah; tidak otomatis Rp0; biaya butuh persetujuan Owner | Belum dipilih; keputusan Owner (B-07) |

Tidak ada paid resource, billing, upgrade, atau paid fallback yang diaktifkan pada Stage 00.

## 2. Fakta Teramati (Verified/Observed)

- Freebuff menyediakan repository workspace, baca/tulis file, terminal bash sinkron (batas 600 detik per perintah), Node 24.22.1, npm 11.19.1, Python 3.12.3, git 2.43.0.
- Akses jaringan keluar: `api.github.com` (200) dan `registry.npmjs.org` (200).
- File di `/workspace` persisten; checkpoint tidak menyimpan `node_modules`, venv, build output, cache (perlu install ulang setelah restore).
- Tidak ada project secret di environment sesi ini; mekanisme Settings → Project settings → Secrets tersedia di platform (belum diuji injeksinya).
- `cloud_git` tersedia untuk fetch/pull/push; belum diuji dan tidak dipakai di Stage 00.
- Prioritas model, kuota free tier, ukuran konteks, dan durasi sesi: **Unknown / Not Verified** (tidak dapat diukur dari dalam sesi).

## 3. Kelayakan Rp0 per Kebutuhan

| Kebutuhan | Opsi gratis yang layak | Risiko/limit | Status |
|---|---|---|---|
| Coding agent / AI bantu pengembangan | Freebuff free tier (sesi ini); model routing berdasarkan risiko (Master Prompt/Efficiency Standard) | Kuota & model Unknown; harus per-stage, handoff ringkas | Observed terbatas |
| Repository & version control | GitHub (repo `axvme/TBD` sudah ada, publik) | Branch protection belum aktif; Actions free tier | Verified untuk akses |
| CI (lint/typecheck/test) | GitHub Actions free tier (runner ubuntu-latest) | Menit gratis terbatas; tidak dipakai untuk deploy berbayar | Belum dibuat (Stage 01) |
| Package registry | npm/pnpm public (200) | Supply chain: lockfile, audit | Verified akses |
| Local dev runtime | Node/npm/Python/git di VM Freebuff | Dependensi hilang setelah checkpoint; install ulang | Verified |
| Hosting/app infrastructure (produk) | Belum dipilih; kandidat free tier (mis. Cloudflare, Render/Fly free, Supabase free, Neon free) | Kuota, sleep, batas koneksi, data retention, vendor lock-in | Belum dievaluasi; Stage 01/04/08; **bukan** jaminan Rp0 |
| Auth (jika managed) | Free tier kandidat atau self-hosted di Fastify | Batas MAU, privasi, lock-in | Belum dipilih (ADR-0003) |
| External providers | Akun pengguna gratis (Google/OneDrive/Dropbox/Nextcloud self-host) | Google/Dropbox verification; Nextcloud butuh server/instance untuk test | Belum diuji (Stage 06) |
| Independent security review | Belum ada jalur gratis yang terverifikasi | Kualitas/kredibilitas; biaya jika auditor eksternal | **Blocked/Belum diputuskan Owner** |

## 4. Privacy, Reliability, Lock-in, Operational Risk

- **Freebuff:** kuota/model/konteks tidak diketahui; jangan menaruh secret di file atau chat; project secrets harus masuk mekanisme platform. Risiko terputus di tengah stage → mitigasi dengan checkpoint/handoff yang sering.
- **GitHub Actions/registry:** bergantung pada GitHub; repo sudah di sana. CI sebaiknya sederhana agar portabel.
- **Hosting free tier:** dapat berubah/menghapus resource; arsitektur wajib portabel (PostgreSQL standar, storage abstraction, env config). Jangan aktifkan billing otomatis.
- **Product AI:** biaya ditanggung pengguna (BYOK) atau Owner (Built-in AI, boleh OFF). Kebijakan retention/training provider harus diungkap apa adanya.

## 5. Kesimpulan

- Development AI dan development infrastructure **layak dengan target Rp0** untuk Stage 01–02 (local-only + GitHub Actions) dan masih layak untuk Stage 03–05 bila hosting/CI free tier cukup; kuota Freebuff dan hosting harus dipantau.
- Dua hal dapat memaksa keputusan biaya Owner: (1) independent security review, (2) hosting/test environment produk yang tidak tercakup free tier. Keduanya didokumentasikan, tidak diasumsikan, dan tidak diaktifkan.
- Tidak ada rekomendasi upgrade berbayar.


---

## docs/11-stage-00/05-PROVIDER_CAPABILITY_MATRIX.md

# 05 — Provider Capability Matrix (Dokumentasi Resmi, Belum Diuji Live)

Status: **research only** — tidak ada pendaftaran aplikasi OAuth, tidak ada credential, tidak ada live integration test. Semua fakta berasal dari dokumentasi resmi (URL di bawah). Item yang tidak didokumentasikan ditandai **Unknown**. Verifikasi live adalah syarat Stage 06 (T12–T15, kedua mode, tiap provider independen).

## 1. Matrix Ringkas

| Aspek | Google Drive (Drive API v3) | OneDrive (Microsoft Graph) | Dropbox (API v2, scoped app) | Nextcloud (WebDAV/OCS) |
|---|---|---|---|---|
| API file utama | `files.list/get/create/update`, export | `driveItem`, `content`, `delta` | `files/list_folder`, upload/download | WebDAV `PROPFIND`/`PUT`/`GET` |
| Change detection | Changes API + page token | `delta` + `deltaLink` | `list_folder` cursor + `continue` | ETag parent propagation (tidak ada delta universal) |
| OAuth model | Authorization code; browser code model butuh backend untuk exchange + refresh token | Auth code + PKCE untuk SPA; tanpa client secret | Auth code + PKCE (public client); `token_access_type=offline` untuk refresh | **Confidential client saja; PKCE tidak didukung; client secret wajib** |
| Least-privilege app scope | `drive.appdata` (private) / `drive.file` (dipilih pengguna) | `Files.ReadWrite.AppFolder` (delegated, preview, personal) | App Folder saat pembuatan app | Tidak ada scope folder; akses akun penuh |
| General file scope | `drive` (restricted) | `Files.Read` / `Files.ReadWrite` | Full Dropbox | Sama (akses akun penuh) |
| Verification/review | Scope sensitif/restricted → Google verification; restricted lewat server pihak ketiga → security assessment (CASA) | Publisher verification (trust signal; consent admin policy berlaku) | Development: pengguna penguji terbatas; >50 user → wajib production review | Tidak ada review global; admin instance mendaftarkan OAuth client |
| Browser/CORS | JS quickstart resmi ada; upload CORS tidak diblokir menurut dokumen | CORS didukung; `/content` redirect 302 (unduh perlu penanganan) | CORS didukung dengan aturan khusus (`arg`, content-type, `reject_cors_preflight`) | CORS endpoint REST app kustom; WebDAV dari origin lain tidak dijamin → tergantung instance |
| Rate limit | 1.000.000 quota unit/menit/project; 325.000/menit/user | Throttling 429 + Retry-After; kuota varies | Tidak dipublikasikan angka; 429 + Retry-After | Tergantung instance/admin |
| Upload kecil / besar | ≤5 MB simple/multipart; >5 MB resumable; max 5 TB | ≤250 MB single; >250 MB upload session (<60 MiB/request); file limit 250 GB | ≤150 MiB direct; >150 MiB session (chunk ≤150 MiB; max ~2 TiB; sesi 7 hari) | PUT; chunked upload; default max upload 512 MB (bisa diubah admin) |
| Metadata terlihat provider | name, MIME, parents, size, timestamps, ID | name, size, times, eTag/cTag, quota | name/path, size, modified times, rev, content hash | path, size, type, ETag, timestamps |
| Client-side encryption | Bisa; metadata tetap terlihat | Bisa; metadata tetap terlihat | Bisa; metadata tetap terlihat | Bisa; metadata tetap terlihat |
| Sync semantics | Change entries bukan field diff; persist state + bandingkan; konflik aplikasi | delta + eTag/cTag; conflict behavior upload session (`fail`/`replace`/`rename`) | cursor + revisions; tidak ada merge otomatis | ETag; tidak ada merge otomatis |
| Mode A: Encrypted Workspace Storage | `drive.appdata` atau `drive.file`; konten ciphertext; nama acak disarankan | App Folder; konten ciphertext | App Folder; konten ciphertext | Subfolder produk (kontrol aplikasi, bukan isolasi provider) |
| Mode B: General External File Access | `drive` scope (restricted, verifikasi/CASA); plaintext di Drive kecuali user memilih enkripsi | `Files.ReadWrite`; plaintext di OneDrive kecuali user memilih enkripsi | Full Dropbox; plaintext kecuali user memilih enkripsi | Akses file akun; plaintext kecuali user memilih enkripsi |

## 2. Sumber Resmi

**Google Drive**
- Files API: https://developers.google.com/workspace/drive/api/reference/rest/v3/files
- Download/export: https://developers.google.com/workspace/drive/api/guides/manage-downloads
- Changes: https://developers.google.com/workspace/drive/api/guides/about-changes
- Upload: https://developers.google.com/workspace/drive/api/guides/manage-uploads
- Quotas: https://developers.google.com/workspace/drive/api/guides/quotas
- Scopes: https://developers.google.com/workspace/drive/api/guides/api-specific-auth
- App data folder: https://developers.google.com/workspace/drive/api/guides/appdata
- OAuth web code model: https://developers.google.com/identity/oauth2/web/guides/use-code-model
- Restricted scope verification: https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification
- JS quickstart: https://developers.google.com/workspace/drive/api/quickstart/js

**OneDrive / Microsoft Graph**
- driveItem: https://learn.microsoft.com/en-us/graph/api/resources/driveitem?view=graph-rest-1.0
- Delta: https://learn.microsoft.com/en-us/graph/api/driveitem-delta?view=graph-rest-1.0
- Upload small: https://learn.microsoft.com/en-us/graph/api/driveitem-put-content?view=graph-rest-1.0
- Upload session: https://learn.microsoft.com/en-us/graph/api/driveitem-createuploadsession?view=graph-rest-1.0
- App Folder: https://learn.microsoft.com/en-us/graph/onedrive-sharepoint-appfolder
- Auth code + PKCE: https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow
- Refresh tokens: https://learn.microsoft.com/en-us/entra/identity-platform/refresh-tokens
- Throttling: https://learn.microsoft.com/en-us/graph/throttling
- CORS: https://learn.microsoft.com/en-us/onedrive/developer/rest-api/concepts/working-with-cors?view=odsp-graph-online
- Permissions: https://learn.microsoft.com/en-us/onedrive/developer/rest-api/concepts/permissions_reference?view=odsp-graph-online

**Dropbox**
- Authorization/OAuth: https://docs.dropboxapi.com/dropbox-api/docs/get-started/authorization
- Quickstart/scopes: https://docs.dropboxapi.com/dropbox-api/docs/get-started/quick-start
- list_folder: https://docs.dropboxapi.com/dropbox-api/api-reference/user-endpoints/files/list-folder
- Metadata: https://docs.dropboxapi.com/dropbox-api/api-reference/user-endpoints/files/get-metadata
- Upload: https://docs.dropboxapi.com/dropbox-api/api-reference/user-endpoints/files/upload
- Upload session: https://docs.dropboxapi.com/dropbox-api/api-reference/user-endpoints/files/upload-session-start
- Request formats/CORS: https://docs.dropboxapi.com/dropbox-api/docs/technical-reference/request-response-formats
- Performance/rate limits: https://docs.dropboxapi.com/dropbox-api/docs/performance
- Developer guide (review/production): https://docs.dropboxapi.com/dropbox-api/docs/developer-resources/developer-guide

**Nextcloud**
- WebDAV basic: https://docs.nextcloud.com/server/stable/developer_manual/client_apis/WebDAV/basic.html
- Chunked upload: https://docs.nextcloud.com/server/stable/developer_manual/client_apis/WebDAV/chunking.html
- OAuth 2.0 admin: https://docs.nextcloud.com/server/stable/admin_manual/configuration_server/oauth2.html
- Big file upload config: https://docs.nextcloud.com/server/stable/admin_manual/configuration_files/big_file_upload_configuration.html
- REST/CORS: https://docs.nextcloud.com/server/stable/developer_manual/digging_deeper/rest_apis.html
- OCS overview: https://docs.nextcloud.com/server/stable/developer_manual/client_apis/OCS/ocs-api-overview.html

## 3. Fakta vs Inferensi vs Belum Terverifikasi

**Fakta dokumentasi:** model OAuth/scope, batas ukuran upload, rate limit terdokumentasi, dan mekanisme change detection di atas sesuai URL resmi.

**Inferensi (desain):**
- Nextcloud dan Google refresh token membutuhkan backend token broker. Arsitektur sudah memiliki backend Fastify, jadi ini kompatibel (ADR-0005), tetapi menambah permukaan keamanan token.
- Mode A dengan scope minimum layak untuk keempat provider. Mode B untuk Google `drive` dan Dropbox Full Dropbox memicu verifikasi/review; Nextcloud mode B setara akses akun penuh.
- Nama file dan ukuran tetap terlihat provider pada kedua mode; obfuscation nama hanya mengurangi kebocoran judul, bukan metadata ukuran/waktu.

**Unknown / Not Verified (harus diuji live di Stage 06):**
- Perilaku CORS nyata untuk upload/download dari origin PWA.
- Kuota/rate limit aktual per akun pengguna dan penanganan 429/Retry-After.
- Perilaku konflik dan partial upload pada setiap provider.
- Apakah `Files.ReadWrite.AppFolder` stabil/didukung untuk semua jenis akun Microsoft.
- Batas ukuran upload efektif dan konfigurasi CORS/instance Nextcloud target.
- Masa berlaku refresh token dan kebijakan consent admin/organisasi (Microsoft/Google Workspace).
- Ketersediaan dan waktu proses verifikasi Google/Dropbox production.

## 4. Dampak ke Stage 06 (ringkas)

- Siapkan backend token broker minimal sebelum live test (butuh keputusan Owner atas OAuth app registration).
- Mulai pengajuan verifikasi Google/Dropbox lebih awal (lead time); jangan klaim dukungan sebelum lolos.
- Nextcloud live test memerlukan instance Nextcloud (self-hosted/free) dan registrasi OAuth client oleh admin instance.
- Untuk setiap provider, catat: API/version, scope, environment, tanggal, hasil, batasan — tanpa secrets.


---

## docs/11-stage-00/06-STAGE_IMPLEMENTATION_PLAN.md

# 06 — Stage Implementation Plan, Acceptance Gates, dan Verification Strategy

Basis: urutan baseline di Technical Architecture Appendix C dan `stages/README.md`. Stage 00 tidak mengubah urutan; bukti repository/environment saat ini tidak mendukung perubahan urutan.

## 1. Urutan dan Gate

| Stage | Hasil utama | Dependency | Acceptance gate (ringkas) |
|---|---|---|---|
| 01 Platform & local-first | App shell modular, strict TS, build/lint/typecheck/test scripts, env validation, contract typing, IndexedDB/Dexie persistence + migrations, guest mode, auth/account foundation (sesuai ADR-0003), redacted logging, CI dasar | Stage 00 artifacts ini | Build reproducible; lint/typecheck/test lulus; reload/restart persistence; migrasi diuji; auth/session/isolation test T01; tidak ada secret/plaintext di log |
| 02 Notepad + Code Editor core | 3 mode Notepad, Code Editor core, import/export, autosave/recovery, responsive, tanpa AI | Stage 01 | Editing/persistence/import/export/recovery/responsive/accessibility test; no silent corruption; AI tetap opsional |
| 03 E2EE + key lifecycle | Client-side E2EE semua konten, device enrollment, wrapping/envelope, recovery, revocation, rotation, history, backup/restore; integrasi consent contracts | Stage 01/02, ADR-0001/0002 difinalisasi + **independent review** | SEC-01..09, T02–T04; tidak ada plaintext/key di server/log/backup; independent review tanpa blocker tersisa |
| 04 Encrypted sync | Cross-device sync dengan acknowledgement, offline queue persisten, idempotency, conflict detection/resolution, backup/restore ciphertext | Stage 03 gate | SEC-20..22, T06–T08, T19; multi-device/offline/replay/concurrency/no silent overwrite |
| 05 Basic Collaboration | Invite terikat identitas, Owner/Editor/Viewer, member lifecycle, per-resource key + envelopes, revoke + rotation | Stage 03, 04 | SEC-15..19, T09–T11; server hanya ciphertext/envelope; role enforcement & IDOR ditolak |
| 06 External Storage | 4 provider × 2 mode, capability discovery, least-privilege OAuth, token lifecycle, error/rate limit handling | Stage 03, ADR-0005, OAuth apps (Owner) | T12–T15 live per provider per mode + T16; ciphertext workspace terkonfirmasi; disclosure mode B |
| 07 AI Workspace | Assistant/Editor/Agent, Built-in AI/BYOK separation, mutual consent, minimization, no silent transfer | Stage 03 boundary, ADR-0006 | SEC-10..14, T17–T18; consent denied blocks transfer; BYOK secret private; no paid fallback |
| 08 Admin + QA + release readiness | Basic Admin Dashboard (control plane terpisah), integrated E2E/security/perf/a11y, backup/rollback rehearsal, release recommendation | Stage 01–07, infra decision | T20–T21, release checklist/gates; Admin tidak bisa akses plaintext/BYOK; rekomendasi release (bukan deploy) |

## 2. Rekomendasi Stage 01

1. Scaffold monorepo `pnpm` + Turborepo sesuai stack baseline (React + Vite, Tailwind, Radix, TanStack Router/Query, Zustand, Dexie; Fastify + PostgreSQL + Drizzle + Zod untuk backend).
2. Aktifkan strict TypeScript, ESLint/Prettier (atau setara), Vitest + RTL + Playwright; script `lint`, `typecheck`, `test`, `build`; minimal satu GitHub Actions workflow CI (gratis) untuk lint/typecheck/test/build.
3. Implementasikan `CryptoProvider` interface **stub/no-op** dan batas modul yang jelas; jangan implementasikan kriptografi atau klaim E2EE sebelum Stage 03.
4. Implementasikan local-first store dengan versioning/migrasi IndexedDB, typed contracts (documents, projects, preferences, sync status, adapter, errors), dan guest mode.
5. Siapkan kerangka auth yang netral-vendor; aktifkan email/password + session cookie HttpOnly/Secure/SameSite bila tercakup; Google Sign-In menunggu OAuth client Owner.
6. Siapkan `.env.example` tanpa nilai secret, validasi env, dan logging redaction.
7. Jangan kirim konten ke cloud/sync/provider sebelum Stage 03.

## 3. Strategi Verifikasi

- Ikuti QA Strategy/Test Matrix/Security Test Plan; status Pass butuh eksekusi nyata + evidence.
- Stage 01–02: unit/component/integration/E2E lokal, migration, recovery, accessibility, responsive.
- Stage 03–05: security tests SEC-01..22 + ciphertext inspection + multi-device; independent review evidence.
- Stage 06: live test per provider per mode (bukan mock), catat API/scope/versi/tanggal/hasil.
- Stage 07: network payload inspection, consent, secret isolation, fallback/cost controls.
- Stage 08: integrated E2E, backup/restore, rollback rehearsal, release checklist.
- Setiap stage: catat command, alasan, hasil; bedakan Verified/Observed/Inferred/Unknown/Blocked; perbarui checkpoints.

## 4. Owner Decisions (hanya yang benar-benar memerlukan Owner)

| # | Keputusan | Opsi | Rekomendasi | Kapan |
|---|---|---|---|---|
| O-1 | Reviewer keamanan independen (orang/lembaga) dan pendanaan bila berbayar | (a) reviewer komunitas/relawan tanpa biaya, (b) auditor eksternal berbayar dengan persetujuan biaya | Mulai cari opsi gratis/kredibel; biaya apa pun butuh persetujuan terpisah | Sebelum Stage 03 acceptance (idealnya mulai sekarang) |
| O-2 | OAuth app registration & akun developer provider (Google Cloud, Entra, Dropbox, instance Nextcloud) | (a) daftar sekarang di akun gratis Owner, (b) tunda sampai Stage 06 | Daftar lebih awal untuk Google/Dropbox agar lead time verifikasi tidak memblokir | Sebelum Stage 06; Google Sign-In di Stage 01 juga butuh OAuth client |
| O-3 | Product operational infrastructure/hosting & batas biaya | (a) free tier saja, (b) anggaran tertentu dengan persetujuan | Evaluasi free tier dulu; jangan aktifkan billing otomatis | Sebelum Stage 04/08 |
| O-4 | Backend token broker minimal untuk OAuth provider | (a) izinkan backend broker (Fastify) sesuai arsitektur, (b) batasi ke provider PKCE-only | (a) karena Nextcloud/Google butuh confidential client/refresh di backend | Sebelum Stage 06 (dapat disiapkan Stage 01) |
| O-5 | Built-in AI saat MVP aktif atau OFF | (a) OFF saat launch, (b) aktif dengan provider gratis | (a) OFF diperbolehkan arsitektur dan menghindari biaya | Sebelum Stage 07 |
| O-6 | Branch protection untuk `main` (dan branch kerja) | (a) aktifkan required checks, (b) biarkan | (a) aktifkan setelah CI Stage 01 ada | Setelah Stage 01 |

Catatan: keputusan teknis rutin (library, struktur folder, konfigurasi lint/test) diambil AI agent dalam batas arsitektur dan dicatat di ADR/checkpoint.


---

## docs/08-checkpoints/PROJECT_STATE.md

# Project State

## Repository
- Repository: axvme/TBD.
- Authorized working branch: docs/cross-document-audit-2026-12 (remote HEAD `ad696c723eb48327d914a41d67ed89df674b1947`).
- Stage 00 execution workspace: Freebuff chat branch `freebuff/fb99e7f3639d9bba1c387a5f`, HEAD `ad696c723eb48327d914a41d67ed89df674b1947` (identical to the authorized branch tip); `main` = `a2b39f6d9bc7cfe87ffce295e4b178cc18e54d23`. No commit, push, PR, or merge was made; `main` was not touched.
- Repository is documentation-first/greenfield (Verified 2026-12-18): no application source, package manifest, lockfile, build/test scripts, database schema, or application CI. Only documentation plus `.github/workflows/list-urls.yml` (URL-list artifact workflow).

## Product baseline
- Web application, responsive desktop/tablet/mobile, installable PWA; native desktop app is outside MVP.
- Professional Notepad and Code Editor core work independently of AI.
- Mandatory MVP: E2EE/key lifecycle, encrypted cross-device sync, Basic Collaboration, four external storage providers/two modes, explicit AI plaintext consent, Basic Admin Dashboard, integrated QA/security/release gates.
- Terminal/runtime sandbox, debugger, Git, extensions, and advanced LSP are staged capabilities, not baseline Stage 02 acceptance.
- Development AI/development infrastructure target Rp0. Product AI may be free or paid with transparency/consent; product operational infrastructure is evaluated separately.

## Roles and execution workflow
- Owner sets product vision/business requirements and operates Freebuff by pasting stage prompts.
- Assistant owns design, architecture, documentation, sequencing, prompt preparation, consistency, QA/audit, and corrective instructions.
- Freebuff coding agent executes the prompt and returns evidence.
- Routine documentation and in-scope technical decisions do not require repeated Owner approval.
- Owner-level scope/policy/fundamental architecture decisions and separate external actions remain gated.

## Current stage status
- Stage 00 executed in Freebuff on 2026-12-18 (validation/planning only). Deliverables in `docs/11-stage-00/`:
  1. repository/environment validation report
  2. dependency map and risk/blocker register
  3. draft ADRs (crypto/key lifecycle, identity, sync, provider adapters, AI boundary, independent review)
  4. Development AI/free-tier feasibility report
  5. provider capability matrix (documentation research only; no live tests)
  6. stage implementation plan with gates and Owner decisions
- Rows above in PROJECT_INDEX/checkpoints updated to include Stage 00 artifacts.
- Stage 00 recommends keeping the Stage 01–08 order. Stage 01 has not started.

## Verification status
- Repository/Git/tree/runtime/network checks: Verified (see `docs/11-stage-00/01-REPOSITORY_ENVIRONMENT_VALIDATION.md`).
- Freebuff capabilities: file read/write, terminal, Node/npm/Python/git, github/npm network Observed/Verified. Free-tier quotas, model routing, context size, session limits, secret injection, commit/PR: Unknown / Not Verified.
- Application build/tests: Not Run (no manifest/source).
- Provider live integration tests: Not Run (research only).
- Independent security review: Not Performed; required before E2EE acceptance.
- Remaining Owner decisions: O-1 independent reviewer, O-2 OAuth app registration, O-3 product infrastructure/budget, O-4 backend OAuth token broker, O-5 Built-in AI at launch, O-6 branch protection (see `docs/11-stage-00/06-STAGE_IMPLEMENTATION_PLAN.md`).

Update only from verified repository, implementation, and test evidence.


---

## docs/08-checkpoints/NEXT_TASK.md

# Next Task

## Immediate action
Assistant reviews the Stage 00 report (`docs/11-stage-00/`) and resolves the Owner-level decisions that block later stages. Owner decides O-1 (independent reviewer) and O-2 (OAuth app registration timing), and confirms O-3..O-6 where needed. Then prepare and supply the Stage 01 prompt:
`docs/05-development/stages/STAGE_01_PLATFORM_FOUNDATION.md`.

Stage 01 must not start automatically from Stage 00; it uses its own prompt.

## Stage 01 prerequisites (from Stage 00)
- Stage 00 artifacts accepted by assistant.
- Stage 01 workspace/commit permissions and target branch confirmed (workspace branch `freebuff/...` currently matches `docs/cross-document-audit-2026-12` HEAD).
- Auth approach decision (ADR-0003): self-hosted simple session vs managed free tier; Google Sign-In needs OAuth client (Owner action).
- Keep local-first only: no E2EE cryptography before Stage 03; no cloud plaintext upload; no paid resources.

## Candidate sequence (unchanged)
Stage 01 platform/local-first → Stage 02 Notepad and Code Editor core → Stage 03 E2EE/key lifecycle + independent review → Stage 04 encrypted sync → Stage 05 Basic Collaboration → Stage 06 four providers/two modes → Stage 07 AI Workspace/consent → Stage 08 Basic Admin Dashboard and integrated QA/release readiness.

## Required evidence for Stage 01
Return actual commands/results, build/lint/typecheck/test evidence, changed-file list, branch/HEAD, Not Run items, risks, and how auth/local-persistence/redaction were tested. Do not ask Owner to repeat context recorded in Stage 00 artifacts or checkpoints.


---

## docs/08-checkpoints/TASK_LOG.md

# Task Log

Append one entry per meaningful task. Never record an operation as successful before verifying its result.

## 2026-12-18 — Stage 00 validation and planning
- Objective: Verify repository/Freebuff environment, map MVP dependencies/risks, draft ADRs, research provider capabilities, and produce Stage 01–08 implementation plan.
- Workspace branch: freebuff/fb99e7f3639d9bba1c387a5f at HEAD ad696c723eb48327d914a41d67ed89df674b1947 (matches remote docs/cross-document-audit-2026-12).
- Created: docs/11-stage-00/ (6 artifacts + README). Updated: PROJECT_INDEX, PROJECT_STATE, NEXT_TASK, CHANGELOG, HANDOFF.
- Verification: git status/branch/HEAD/remote/tree; node/npm/python/git versions; curl HTTP 200 to api.github.com and registry.npmjs.org; env variable names only (no secrets). No source/package/test/CI exists.
- Not Run: install, build, lint, typecheck, tests, OAuth registration, provider live tests, independent security review, commit/push/PR.
- Key findings: repository remains greenfield; Freebuff quotas/context/secrets/PR capabilities Unknown; Google/Nextcloud OAuth require backend token broker; draft ADRs need independent review.
- Next action: assistant review of Stage 00 artifacts and Owner decisions O-1..O-6; then Stage 01 prompt.

## 2026-12-19 — Owner/assistant/Freebuff workflow alignment
- Objective: Make repository instructions reflect the agreed division of responsibilities and remove redundant document/stage approval loops.
- Branch: docs/cross-document-audit-2026-12.
- Updated: Stage 00 prompt, stages README, AI Onboarding, Project Index, Project State, Next Task, Handoff, Changelog.
- Decisions: Owner defines vision and operates Freebuff; assistant owns design/architecture/docs/prompts/QA/audit; Freebuff coding agent executes technical prompts. Routine technical/documentation decisions are handled within established scope.
- Preserved boundaries: no paid resources/billing/upgrade, OAuth/app registration, destructive actions, merge to main, or deployment without separate authorization.
- Verification: GitHub branch/HEAD checked before update; documentation consistency review. Application build/source tests: Not Run.
- Next action: Owner pastes Stage 00 prompt into Freebuff and returns its report; assistant audits evidence and prepares Stage 01 prompt.


## 2026-12-19 — Final cross-document audit
- Objective: Audit full documentation set, resolve workflow/governance contradictions, and record residual risks.
- Branch: docs/cross-document-audit-2026-12; audit base HEAD: 7bd1837e46f22c3e594ebd20cb41ac3780eea000.
- Scope inspected: product vision, PRD, architecture, UI/UX, master prompt, stages 00–08, index/onboarding, QA/test/security/acceptance, checkpoints, release docs, README, repository tree and branch metadata.
- Changes: Stage 01–08 prompts, Development Master Prompt, Project Index, checkpoints, and final audit report.
- Findings: No app source/build/test evidence; Freebuff capability unknown; external provider live tests and independent security review not performed; main and working branch protection disabled; no application CI build/test workflow present in inspected tree.
- Verification: GitHub branch HEAD/tree/API metadata and cross-document text review. Source tests/build: Not Run.
- Next action: Run Stage 00 in Freebuff; return complete report and evidence for assistant review.


---

## docs/08-checkpoints/CHANGELOG.md

# Changelog

Record meaningful project and workflow changes. Do not mark an unmerged branch as released.

## 2026-12-18 — Stage 00 validation artifacts
- Added `docs/11-stage-00/` with repository/environment validation, dependency/risk register, draft ADRs, Development AI Rp0 feasibility, provider capability matrix, and stage implementation plan.
- Updated PROJECT_INDEX and checkpoints (PROJECT_STATE, NEXT_TASK, TASK_LOG, CHANGELOG, HANDOFF) with Stage 00 evidence and Owner decisions.
- Verification: git/tree/runtime/network checks in Freebuff. Application build/tests Not Run (no source/manifest). No OAuth registration, provider live tests, or independent security review.
- No source code, dependencies, runtime configuration, or branch main changed; no commit or push.

## 2026-12-19 — Role and execution workflow alignment
- Clarified Owner / assistant / Freebuff coding-agent responsibilities.
- Removed redundant approval gates for routine documents and in-scope technical decisions.
- Reframed Stage 00 as a prepared prompt for Owner-operated Freebuff execution.
- Preserved separate authorization boundaries for paid services, billing, OAuth/app registration, destructive actions, merge to main, and deployment.
- Verification: documentation review only; no application source build/tests run.
- Branch: docs/cross-document-audit-2026-12.


## 2026-12-19 — Final cross-document audit
- Audited Product Vision, PRD, Technical Architecture, UI/UX, Development Master Prompt, Stage 00–08, Project Index, AI Onboarding, QA/security/acceptance, checkpoints, and release documentation.
- Removed conflicting per-stage approval language from Stage 01–08; each supplied stage prompt authorizes only its own scope, subject to dependency gates.
- Aligned Development Master Prompt governance with delegated routine documentation and in-scope technical maintenance.
- Updated Project Index statuses to distinguish current maintained baselines from explicit Owner approval.
- Recorded repository governance finding: `main` and working branch protection are disabled; no CI build/test workflow was found in the inspected tree.
- Added `docs/10-audit/FINAL_CROSS_DOCUMENT_AUDIT.md` with findings, remediation, residual risks, and verification boundaries.
- Verification: documentation cross-check and GitHub repository metadata inspection. Application implementation/build/tests and Freebuff capabilities remain Not Verified.


---

## docs/08-checkpoints/HANDOFF.md

# Handoff

## Task and status
- Task: Stage 00 — repository/environment validation, ADR drafts, provider research, implementation plan.
- Status: Stage 00 deliverables complete in workspace; awaiting assistant review / Owner decisions. Stage 01 not started.
- Date: 2026-12-18.

## Repository state
- Repository: axvme/TBD.
- Authorized branch tip (remote): docs/cross-document-audit-2026-12 = `ad696c723eb48327d914a41d67ed89df674b1947`.
- Freebuff workspace branch: freebuff/fb99e7f3639d9bba1c387a5f, HEAD `ad696c723eb48327d914a41d67ed89df674b1947`; working tree had no pre-existing uncommitted changes.
- Stage 00 changes are uncommitted documentation files only (`docs/11-stage-00/*`, updated `docs/08-checkpoints/*`, `docs/PROJECT_INDEX.md`). No commit/push/PR/merge, no source/config/runtime/schema changes, `main` untouched.
- Repository remains greenfield: no source, manifests, tests, or build CI.

## Stage 00 deliverables
- `docs/11-stage-00/01-REPOSITORY_ENVIRONMENT_VALIDATION.md`
- `docs/11-stage-00/02-DEPENDENCY_MAP_AND_RISK_REGISTER.md`
- `docs/11-stage-00/03-ADR_DRAFTS.md`
- `docs/11-stage-00/04-DEV_AI_FREE_TIER_FEASIBILITY.md`
- `docs/11-stage-00/05-PROVIDER_CAPABILITY_MATRIX.md`
- `docs/11-stage-00/06-STAGE_IMPLEMENTATION_PLAN.md`
- Updated: PROJECT_STATE, NEXT_TASK, TASK_LOG, CHANGELOG, HANDOFF, PROJECT_INDEX.

## Key findings
- Freebuff environment has working file read/write, terminal (bash, max 600 s per command), Node 24.22.1, npm 11.19.1, Python 3.12.3, git 2.43.0; github/npm network reachable (HTTP 200). Free-tier quotas/model/context/secret injection/commit-PR remain Unknown / Not Verified.
- No app build or tests exist to run: Not Run.
- Provider research (documentation only): Google and Nextcloud OAuth need a backend token broker (Google refresh flow; Nextcloud confidential client, no PKCE). Microsoft and Dropbox support PKCE public clients. Mode A can use least-privilege app scopes; Mode B needs broader scopes with Google/Dropbox verification risk. No OAuth apps registered, no live tests.
- ADRs are drafts requiring specialist/independent review; no E2EE design is claimed safe.

## Owner decisions needed
O-1 independent security reviewer (and funding if paid); O-2 OAuth app registration timing; O-3 product infrastructure/budget; O-4 backend OAuth token broker; O-5 Built-in AI at launch; O-6 branch protection after CI. Details and options in `docs/11-stage-00/06-STAGE_IMPLEMENTATION_PLAN.md`.

## Remaining unknowns / blockers
- Freebuff free-tier limits; actual hosting free-tier suitability.
- Independent security review provider and cost.
- Live provider behavior (CORS, rate limits, conflicts, Nextcloud instance config).
- No branch protection/CI build checks yet.

## Next action
Assistant reviews Stage 00 evidence and updates docs/decisions; Owner answers O-1/O-2 and supplies Stage 01 prompt when ready. Stage 01 uses `docs/05-development/stages/STAGE_01_PLATFORM_FOUNDATION.md`.

## Separate action boundaries
No permission is inferred for paid services, billing/upgrade, OAuth/app registration, destructive actions, merge to `main`, or deployment. Stage 00 did not commit or push.


---

## docs/PROJECT_INDEX.md

INDEKS PROYEK (PROJECT INDEX)

1. IKHTISAR PROYEK

Repository ini berisi visi produk, persyaratan, arsitektur teknis, spesifikasi UI/UX, instruksi pengembangan, AI Skills, dokumentasi quality assurance, checkpoint, dan dokumentasi rilis proyek.

Posisi Produk: A Unified Workspace for Writing, Coding, and AI-Powered Work.
Filosofi Produk: AI-First Workspace, Professional Editor.
Filosofi Bisnis: Free First, BYOK Enabled, Community Supported.

Tiga lingkungan utama: Professional Notepad, Professional Code Editor, dan AI Workspace (Assistant, Editor, Agent). Notepad dan Code Editor tetap dapat digunakan tanpa AI.

2. OTORITAS DOKUMENTASI DAN PEMBAGIAN PERAN

Keputusan Product Owner yang eksplisit dan masih berlaku menjadi otoritas tertinggi untuk visi, tujuan, persyaratan bisnis, dan batas ruang lingkup. Dokumen produk/teknis kanonis menjadi baseline untuk desain dan implementasi.

Pembagian peran:
- Owner menetapkan visi, tujuan, dan persyaratan bisnis serta menjalankan Freebuff dengan memberikan prompt stage.
- Assistant bertanggung jawab atas desain produk/teknis, arsitektur, dokumentasi, urutan implementasi, prompt, konsistensi lintas dokumen, audit, QA, dan instruksi korektif.
- AI coding agent di Freebuff melaksanakan pekerjaan teknis sesuai prompt, memeriksa repository, mengimplementasikan, menguji, dan melaporkan bukti.

Tidak diperlukan persetujuan berulang untuk revisi dokumentasi rutin, keputusan teknis yang berada dalam batas arsitektur, atau langkah kerja yang sudah menjadi tanggung jawab assistant/AI coding agent. Eskalasi kepada Owner hanya untuk perubahan visi/ruang lingkup/kebijakan, arsitektur fundamental, atau tindakan yang memerlukan kewenangan terpisah.

Persetujuan/tindakan terpisah tetap berlaku untuk layanan berbayar/billing/upgrade, OAuth/app registration, tindakan destruktif, merge ke main, dan deployment. Pemberian prompt satu stage tidak otomatis mengizinkan stage berikutnya atau tindakan eksternal di luar prompt.

3. DOKUMENTASI INTI PROYEK

| Dokumen | Path Kanonis | Versi | Status |
|---|---|---:|---|
| Product Vision & Strategy | docs/01-product-vision/Product_Vision_Strategy.md | 1.5 | Current Baseline — Maintained |
| Product Requirements Document | docs/02-product-requirements/PRD_Final.md | 1.4 | Current Baseline — Maintained |
| Technical Architecture | docs/03-technical-architecture/Technical_Architecture_Final.md | 1.2 | Owner-Approved Baseline — Maintained |
| UI/UX Specification | docs/04-ui-ux/UI_UX_Specification_Final.md | 1.3 | Current Baseline — Maintained |
| Development Master Prompt | docs/05-development/DEVELOPMENT_MASTER_PROMPT.md | 1.2 | Current Baseline — Maintained |

PROJECT_INDEX adalah indeks versi, status, dan navigasi. Status Current Baseline — Maintained berarti dokumen aktif yang menjadi acuan kerja dan dipelihara oleh Assistant; status ini bukan klaim bahwa setiap detail pernah disetujui Owner satu per satu. Status Owner-Approved Baseline hanya digunakan untuk keputusan/dokumen yang memang telah disetujui Owner. Status administratif tidak boleh menghentikan pekerjaan rutin atau meminta persetujuan berulang. Assistant menjaga konsistensi dan mengeskalasi hanya keputusan Owner-level yang benar-benar baru atau berdampak.

4. DOKUMENTASI PENDUKUNG

| Dokumen/Folder | Path Kanonis | Tujuan | Status |
|---|---|---|---|
| AI Skills Library | docs/06-ai-skills/ | Skill reusable untuk AI Agent | To be developed |
| Quality Assurance | docs/07-quality-assurance/ | Strategi QA, test matrix, security, acceptance | Maintained |
| Checkpoints | docs/08-checkpoints/ | Kondisi proyek, kemajuan, risiko, handoff | Maintained |
| Release Documentation | docs/09-release/ | Release, deployment, rollback, gates | Maintained |
| Development Stage Prompts | docs/05-development/stages/ | Prompt eksekusi bertahap | Stage 00 Executed — awaiting review; Stages 01–08 Prepared / Dependency-Gated |
| AI Onboarding | docs/AI_ONBOARDING.md | Onboarding dan workflow AI Agent | Operational reference |
| Project Index | docs/PROJECT_INDEX.md | Indeks dokumentasi dan navigasi | Operational reference |
| Final Cross-Document Audit | docs/10-audit/FINAL_CROSS_DOCUMENT_AUDIT.md | Temuan audit, perbaikan, risiko tersisa, dan batas verifikasi | Current
| Stage 00 Artifacts | docs/11-stage-00/README.md | Validasi repository/Freebuff, dependency/risk register, draft ADR, kelayakan Development AI Rp0, capability matrix provider, rencana stage | Draft — awaiting assistant review

5. DOKUMENTASI ROOT DAN NAVIGASI

- README.md — pengantar repository.
- docs/PROJECT_INDEX.md — indeks dokumentasi dan navigasi.
- docs/AI_ONBOARDING.md — onboarding AI Agent dan alur kerja.

AI Agent memeriksa Project Index dan AI Onboarding, kemudian membaca hanya dokumen/bagian relevan beserta dependency yang diperlukan.

6. PEMETAAN TUGAS

| Tugas | Dokumen utama |
|---|---|
| Visi dan strategi | Product Vision & Strategy |
| Fitur dan acceptance criteria | PRD |
| Arsitektur, stack, database, API, storage, sync | Technical Architecture |
| UI, interaksi, responsive/mobile | UI/UX Specification |
| Workflow, coding, governance | Development Master Prompt |
| Tahapan implementasi | docs/05-development/stages/README.md dan prompt stage terkait |
| Onboarding/navigasi | AI_ONBOARDING.md, PROJECT_INDEX.md |
| QA/security/testing | PRD, Technical Architecture, docs/07-quality-assurance/ |
| Checkpoint/handoff | docs/08-checkpoints/ |
| Deployment/release | docs/09-release/ |

7. CHECKPOINT KANONIS

Direktori: docs/08-checkpoints/

- PROJECT_STATE.md
- ARCHITECTURE.md
- IMPLEMENTATION_STATUS.md
- TASK_LOG.md
- KNOWN_ISSUES.md
- NEXT_TASK.md
- CHANGELOG.md
- HANDOFF.md

Perbarui checkpoint ketika ada perubahan berarti. Jangan menduplikasi seluruh dokumen otoritatif.

8. PRINSIP PENGEMBANGAN

Pertahankan keputusan Owner, Local-First/offline, integritas data, portable/vendor-neutral architecture, pemisahan Built-in AI/BYOK/Development AI, privasi BYOK, dokumentasi, efisiensi konteks, dan verifikasi berbasis bukti. Tidak ada subscription, ads, credits, paywall, billing otomatis, atau layanan berbayar Development AI tanpa persetujuan eksplisit.

9. PEMISAHAN DEVELOPMENT AI DAN PRODUCT AI

Development AI dan development infrastructure memiliki target Rp0 dan memprioritaskan opsi gratis yang layak. Product AI dapat menggunakan provider/model gratis atau berbayar sesuai kontrol Owner/pilihan pengguna, transparansi, dan persetujuan eksplisit. Product operational infrastructure dievaluasi secara terpisah; tidak otomatis wajib Rp0. Tidak ada paid fallback otomatis.

10. PEMELIHARAAN DOKUMENTASI

Gunakan nama file kanonis tanpa nomor versi. Catat versi/status di Project Index. Tinjau dependensi lintas dokumen dan pertahankan Git history. Assistant bertanggung jawab menjaga konsistensi dan memperbarui dokumen/checkpoints; Owner tidak perlu menyetujui setiap revisi administratif atau teknis rutin. Perubahan terhadap visi, ruang lingkup, kebijakan bisnis, persyaratan wajib, atau arsitektur fundamental harus dieskalasikan.

11. CONTEXT-EFFICIENT DEVELOPMENT

Ikuti docs/05-development/DEVELOPMENT_EFFICIENCY_STANDARD.md: selective reading, dependency-aware context, change-based context, compact handoff, model routing berbasis risiko, dan request efficiency. Efisiensi tidak boleh mengurangi keamanan, kualitas, pengujian, atau integritas data.

12. STATUS WORKFLOW DAN STAGE

Stage 00 — Executed (2026-12-18); artefak tersedia di docs/11-stage-00/, menunggu review assistant dan keputusan Owner tertentu.
Stages 01–08 — Prepared / Dependency-Gated; jalankan menggunakan prompt stage masing-masing setelah dependency dan acceptance gate sebelumnya terpenuhi.

Owner menjalankan stage dengan memberikan prompt terkait kepada Freebuff. Tidak diperlukan persetujuan terpisah untuk setiap dokumen atau keputusan teknis rutin. Satu prompt hanya mencakup stage yang disebutkan dan tidak mengizinkan tindakan eksternal yang dikecualikan secara eksplisit.

13. DOKUMEN PENDUKUNG KANONIS

Development: DEVELOPMENT_EFFICIENCY_STANDARD.md; stages/README.md; STAGE_00_FOUNDATION_AND_DECISIONS.md; STAGE_01_PLATFORM_FOUNDATION.md; STAGE_02_EDITORS.md; STAGE_03_E2EE.md; STAGE_04_REALTIME_SYNC.md; STAGE_05_BASIC_COLLABORATION.md; STAGE_06_EXTERNAL_STORAGE.md; STAGE_07_AI_WORKSPACE.md; STAGE_08_ADMIN_QA_RELEASE.md.
AI Skills: AI_SKILLS_STANDARD.md; AI_SKILLS_TEMPLATE.md.
QA: QA_STRATEGY.md; TEST_MATRIX.md; SECURITY_TEST_PLAN.md; ACCEPTANCE_CRITERIA.md.
Checkpoints: PROJECT_STATE.md; ARCHITECTURE.md; IMPLEMENTATION_STATUS.md; TASK_LOG.md; KNOWN_ISSUES.md; NEXT_TASK.md; CHANGELOG.md; HANDOFF.md.
Release: RELEASE_STRATEGY.md; RELEASE_CHECKLIST.md; DEPLOYMENT_GUIDE.md; ROLLBACK_PLAN.md; RELEASE_GATES.md.


---
