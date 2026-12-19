# Stage 03 — End-to-End Encryption dan Siklus Key

**Status:** Stage 03A (desain dan security readiness) — **Executed Revision 3, Design Ready for Independent Review**, bukan implementation acceptance. Stage 03B (implementasi E2EE) — Prepared, Dependency-Gated setelah independent design review dan finalisasi ADR kriptografi. Prompt ini menjadi instruksi eksekusi untuk sub-stage yang disebutkan ketika diberikan kepada AI coding agent. Tidak diperlukan persetujuan stage tambahan untuk pekerjaan rutin dalam cakupan; independent review dan gate tetap wajib.

## Tujuan dan prasyarat

Mengimplementasikan dan memverifikasi secara independen E2EE di sisi client untuk setiap jenis konten wajib MVP. Memerlukan Stage 00 telah diterima, crypto protocol/library ADR yang difinalisasi berdasarkan Stage 00 dan ditinjau secara independen, threat model, metadata inventory, desain identity/device dan recovery, serta independent security review.

Stage 03 dipisah menjadi dua sub-stage yang tidak boleh dilompati:

- **Stage 03A — Desain dan security readiness.** Dokumentasi, analisis, dan verifikasi arsitektur keamanan. Tidak mengimplementasikan enkripsi atau mengubah perilaku aplikasi.
- **Stage 03B — Implementasi E2EE.** Implementasi client-side encryption/decryption, key lifecycle, dan kontrak boundary setelah independent design review selesai dan temuan desain yang relevan ditangani.

## Stage 03A — Desain dan security readiness

### Prasyarat
Stage 00/01/02 baseline; dokumen PRD/Technical Architecture/Security Test Plan/Acceptance Criteria/ADR drafts.

### Cakupan
Membuat dokumen kanonis di `docs/14-security-architecture/`:
- `THREAT_MODEL.md` — aset, trust boundary, kemampuan penyerang, STRIDE, mitigasi, verification test, residual risk.
- `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` — evaluasi library (`libsodium-wrappers-sumo`, `@noble/ciphers`/`@noble/hashes`, WebCrypto) dan rekomendasi; prinsip AEAD, KDF, wrapping, randomness, nonce, AAD, versioning, algorithm agility, key separation, forward compatibility, failure-safe.
- `KEY_LIFECYCLE_DESIGN.md` — account/device/resource keys, enrollment, binding, wrapping, recovery, revocation, rotation, history, backup/restore, password reset vs recovery, migrasi, destruction/retention, pencegahan akses Owner/Admin.
- `METADATA_INVENTORY.md` — seluruh metadata yang berpotensi terlihat server/provider/log/telemetry/pihak ketiga, plaintext/ciphertext, akses, kebutuhan, retensi, risiko, mitigasi, U/M/O.
- `INDEPENDENT_SECURITY_REVIEW_PLAN.md` — kualifikasi, independensi, scope desain/implementasi, evidence, severity, remediation/retest, acceptance gate, kandidat reviewer.
- Evaluasi seluruh konten wajib MVP dan area: local IndexedDB/Dexie, memory/browser exposure, XSS/CSP, PWA/service worker, cross-device key transfer, server ciphertext-only boundary, encrypted backup, AI consent boundary, future collaboration key distribution, external storage encrypted workspace mode; integrasi Modular Monolith + Service Abstraction/Adapter.
- Revisi prompt ini untuk memisahkan 03A dan 03B tanpa menghapus persyaratan MVP/melonggarkan gate.

**Revisi 1 (2026-12-19, base `b218e073e032479860989e7e9066c86026312ce2`) — koreksi desain berdasarkan audit arsitektur:**
- **Identitas dan otorisasi perangkat:** K-ACC-ROOT hanya di recovery material (tidak di perangkat kerja); perangkat hanya memegang K-DEV-SIGN + K-DEV-ENC; device certificate + delegation certificate + capability (`device.enroll`, `device.revoke`, `key.rotate`) + `delegationDepth` ber-chain ke root; root/device key compromise dan enrollment tanpa root key tidak terbatas; server tidak dapat memalsukan certificate/statement.
- **Account wrapping key dan revocation:** K-ACC-WRAP-<epoch> berversi; prosedur rotasi dua fase (draft → commit) dengan publikasi `wrap-rotation` bertanda tangan, re-wrap seluruh K-RES/K-BACKUP aktif (ke epoch baru dan K-REC-PUB), distribusi grant private key epoch baru per perangkat (tipe 5), signed ack + smoke test, verifikasi kelengkapan, retire epoch lama; pemisahan eksplisit lima operasi (device revocation, root rotation, wrapping epoch rotation, resource key rotation, collaborator revocation); lost device vs compromised device dibedakan (compromised wajib rotasi semua K-RES + re-enkripsi); batas perlindungan salinan yang sudah diunduh/didekripsi dinyatakan; tidak ada silent data loss.
- **Konstruksi wrapping:** `crypto_box_*`/sealed box dilarang untuk objek ber-AAD; konstruksi ditetapkan X25519 (`crypto_scalarmult`) → HKDF-SHA-256 (`crypto_kdf_hkdf_sha256_extract/expand`) → XChaCha20-Poly1305 + AAD (`headerBytes`), signature Ed25519 terpisah; layout envelope v1 byte-level; tabel KDF per jalur; Argon2id default + minimum; failure behavior.
- **Key directory dan initial trust:** pinned root fingerprint, TOFU + verifikasi out-of-band, SAS enrollment, signed statement chain dengan sequence/hash chain, penolakan rollback/epoch usang, notifikasi perubahan, deteksi konflik; split-view diakui belum terdeteksi penuh; key transparency hanya rencana dan tidak diklaim.
- **Urutan keputusan:** dokumen revisi 1 → independent design review → penanganan temuan → finalisasi ADR kriptografi dengan konfirmasi reviewer → Stage 03B.

**Revisi 2 (2026-12-19, base `78716bd661cfc6107a12e099e7bea1e98749c1e4`) — pengerasan key directory dan protokol rotasi (F-13..F-16):**
- **Signed statement integrity (F-13):** `prevHash` wajib berada di dalam canonical JSON payload yang ditandatangani issuer; signature mengikat `accountId`, `statementType`, `directorySeq`, `prevHash`, `issuerKeyId`, `issuerKind`, `issuedAt`, `supersedes`, seluruh `body`, dan konteks protokol/versi (`TBD-STATEMENT-v1`, `TBD-SIG-v1`, header envelope); genesis memakai anchor deterministik `BLAKE2b-256("TBD-STATEMENT-GENESIS-v1" || rootPub || accountId)`; `statementHash` atas byte envelope tipe 8 lengkap; client memverifikasi urutan + `prevHash` terhadap state lokal dan menangani gap/duplikat/konflik/rollback/fork secara fail-closed.
- **Publikasi public key wrapping awal (F-14):** pendekatan A — `account-genesis` bertanda tangan root memuat `initialWrapEpoch = 1`, `initialWrapKeyId = K-ACC-WRAP-PUB:1`, `initialWrapPub`; perangkat baru mencocokkan public key turunan private key grant dengan `initialWrapPub`; collaborator memverifikasi chain akun sebelum membungkus; rotasi berantai dari epoch 1; perubahan genesis = konflik seq 1 fail-closed.
- **State machine rotasi terautentikasi (F-15):** `IDLE → DRAFT → COMMITTED` dan `DRAFT → ABORTED`; statement bertanda tangan `wrap-rotation` (DRAFT dengan `rotationId`, `targetManifestHash`, `newManifestHash`, daftar grant), `wrap-rotation-commit` (`manifestHash`, `ackSetHash`, `ackCount`, `offlineWaivers`), `wrap-rotation-abort`; objek ack bertanda tangan mengikat `rotationId`, `newEpoch`, `manifestHash`, `directorySeq`, verifikasi grant, dan smoke test; commit ditolak bila manifest/grant/ack tidak lengkap atau issuer revoked; kebijakan offline, timeout/expiry, abort, retry idempotent, partial failure, crash recovery; epoch lama tidak dihapus sebelum commit.
- **Resolusi konflik directory deterministik (F-16):** pemisahan signature validity, issuer authorization, ordering, revocation effective time, trust anchor, split-view; matriks 8 kasus (dua perangkat seq sama, revocation bersaing, issuer dicabut setelah statement, server menahan statement, split-view, root vs delegated, perangkat tertinggal, perangkat baru tanpa checkpoint); root-signed menang atas delegated; root-signed `supersedes`; konflik tak terselesaikan/root equivocation fail-closed.
- **Threat/test:** T-45..T-48 ditambahkan (total 48 ancaman); metadata statement chain/genesis/initial wrap/rotasi/ack/directory head ditambahkan; review plan dan checkpoint disinkronkan.

**Revisi 3 (2026-12-19, base `ae68c7269bc3a896dfbd6856c5d8435c55fdf49b`) — kelengkapan inventaris rotasi terautentikasi dan semantik supersession (F-17..F-18):**
- **Kelengkapan inventaris rotasi (F-17):** inventory commitment `TBD-INV-v1` bertanda tangan perangkat (`inventorySeq` + `prevInventoryHash` + snapshot entri `{keyId, keyVersion, resourceId, objectKind, state}` + `inventoryRoot` + `directorySeq`/`directoryHeadHash`); sumber kelengkapan adalah commitment perangkat, bukan daftar envelope server; `wrap-rotation` DRAFT merujuk `inventoryCommitments`; manifest wajib mencakup gabungan entri aktif semua commitment perangkat aktif; ack mengikat commitment perangkat + `inventoryVerified`/`manifestCoversInventory`; `wrap-rotation-commit` memuat `inventorySetHash` dan ditolak bila kelengkapan tidak dapat dibuktikan; waiver offline hanya membatalkan ack/smoke test, tidak pernah melemahkan cakupan commitment (perangkat tanpa commitment → pending/fail-closed); objek yang ditemukan setelah commit dipulihkan lewat `wrap-rotation-repair` + commitment baru; kunci/envelope/ciphertext lama tidak di-retire sebelum gerbang retensi (commit valid, kelengkapan terbukti, masa tenggang, tanpa repair/konflik, ack/waiver).
- **Supersession semantik atas chain immutable (F-18):** chain (`directorySeq`/`prevHash`/`statementHash`/byte envelope) tetap riwayat immutable dan tidak pernah ditulis ulang/dihapus; `supersedes` adalah lapisan semantik deterministik (canonical chain selection, supersession closure fixed point, invalidasi dependen transitif, replay dari genesis, rekonstruksi state atomik bagi perangkat yang sudah menerima statement tersupersede, envelope terdampak ditandai perlu re-wrap tanpa dihapus); root-signed pada sequence sama dapat menggantikan delegated dengan `prevHash` = hash seq-1 canonical dan `supersedes` atas hash kandidat bentrok; dua delegated berbeda → fail-closed sampai root-signed seq itu; dua root-signed berbeda → root equivocation fail-closed; `account-genesis`/`root-rotation` tidak dapat disupersede; target tak dikenal/gap → fail-closed.
- **Threat/test:** T-49..T-50 ditambahkan (total 50 ancaman); metadata inventory commitment, `inventorySetHash`, repair, dan supersession checkpoint ditambahkan; review plan (pertanyaan 4d–4e) dan checkpoint disinkronkan.

### Batasan 03A (dilarang)
Implementasi encryption/decryption; menambah crypto dependency; mengubah database/IndexedDB schema atau authentication; mengubah source code aplikasi; mengirim data/source ke pihak ketiga; mengaktifkan cloud persistence/sync; menyimpan plaintext key/secret; mengklaim E2EE tersedia. Hanya dokumentasi, analisis, dan pengujian non-destruktif.

### Kriteria penerimaan 03A
- Kelima dokumen kanonis lengkap dan konsisten lintas dokumen (PRD, Technical Architecture, Security Test Plan, Acceptance Criteria, checkpoint), termasuk seluruh perubahan Revisi 1 (root/device separation + delegation, wrapping epoch rotation, konstruksi wrapping + AAD, key directory/initial trust, lost vs compromised, ADR order), Revisi 2 (prevHash di signed statement, publikasi initialWrapPub, state machine rotasi/commit/ack, resolusi konflik deterministik fail-closed), dan Revisi 3 (kelengkapan inventaris rotasi terautentikasi dan semantik supersession atas chain immutable).
- Evaluasi library memuat bukti/versi/audit/lisensi/keterbatasan yang diverifikasi dan rekomendasi beralasan; API wrapping yang dipakai/terlarang diverifikasi terhadap dokumentasi library.
- Threat coverage (termasuk T-41..T-50), metadata coverage (termasuk key directory/statement/recovery/rotation/inventory commitment metadata), key lifecycle completeness, dan security acceptance criteria mapping lengkap; daftar temuan audit F-01..F-18 dan penanganannya tercatat.
- Tidak ada konstruksi kriptografi yang ambigu dan tidak ada kelemahan kritis key lifecycle yang belum ditangani pada tingkat desain sebelum status Design Ready dinyatakan.
- Source code, dependency, schema, auth, IndexedDB, dan perilaku aplikasi tidak berubah.
- Independent review belum dilakukan dan tidak diklaim; status akhir salah satu dari: Design Ready for Independent Review / Design Requires Revision / Blocked. Tidak boleh Implementation Accepted atau E2EE Verified.

### Verification 03A
Cross-document consistency, technical architecture consistency, dependency/library/license review, threat coverage, metadata coverage, key lifecycle completeness, security acceptance criteria mapping; verifikasi git diff hanya dokumentasi dan working tree bersih (kecuali artefak terlarang).

## Stage 03B — Implementasi E2EE

**Status:** Prepared — Dependency-Gated. Dimulai hanya setelah: Stage 03A selesai dengan status Design Ready for Independent Review, independent design review selesai, temuan Critical/High desain ditangani, dan ADR kriptografi difinalisasi.

### Baca terlebih dahulu
Bagian E2EE/security/AI/collaboration/storage pada PRD; E2EE/identity/storage/sync/collaboration/backup/AI pada Technical Architecture; Security & Encryption Center/consent pada UI/UX; Security Test Plan; Acceptance Criteria; ADR yang telah disetujui; dan `docs/14-security-architecture/*`.

### Cakupan
Notepad modes, code contents, workspace documents/files/attachments, saved AI conversations/prompts/context/outputs, collaboration content/comments/discussions, backup, dan versioned content.

### Tugas
1. Terapkan threat model, keputusan library/audited library, dan rekomendasi independent design review sebagai ADR final.
2. Implementasikan sesuai ADR final dan desain Revisi 1 + Revisi 2 + Revisi 3: K-ACC-ROOT hanya di recovery material; K-DEV-SIGN/K-DEV-ENC; device/delegation certificate dengan capability + depth; enrollment Path A (SAS/QR + fingerprint) dan Path B (K-REC-X/K-REC-S); envelope tipe 4/5 dengan konstruksi X25519 → HKDF-SHA-256 → XChaCha20-Poly1305 + AAD + signature Ed25519; layout envelope v1 byte-level; key directory signed statement chain dengan `prevHash` di dalam payload bertanda tangan, genesis anchor, `statementHash`, state lokal `{lastSeq, lastHeadHash}`, deteksi rollback/gap/fork, dan notifikasi perubahan; `initialWrapPub` di `account-genesis` beserta verifikasi public key grant; state machine rotasi `IDLE → DRAFT → COMMITTED`/`ABORTED` dengan statement draft/commit/abort/repair, objek ack bertanda tangan, manifest hash, `ackSetHash`, offline waiver, expiry, retry, partial failure, crash recovery; inventory commitment `TBD-INV-v1` per perangkat, manifest terikat gabungan commitment, `inventorySetHash`, `manifestCoversInventory`, `wrap-rotation-repair`, gerbang retensi sebelum retire kunci/envelope lama; supersession semantik deterministik di atas chain immutable (canonical chain selection, closure, dependen, replay genesis); matriks resolusi konflik directory fail-closed; prosedur terpisah lost device vs compromised device; rotasi root/recovery; history policy; serta batas yang diungkap (TOFU, split-view, salinan yang sudah diunduh/didekripsi).
3. Implementasikan serialization, authenticated encryption interfaces, nonce/IV handling, derivation/wrapping, serta algorithm agility hanya sesuai ADR yang disetujui; jangan membuat primitive/protokol kriptografi sendiri.
4. Implementasikan client encryption/decryption; cegah server menerima plaintext pada jalur normal storage/sync.
5. Simpan ciphertext dan encrypted key envelopes secara terpisah dari minimum metadata; ikuti `METADATA_INVENTORY.md`.
6. Implementasikan device/recovery UX tanpa backdoor Owner/Admin atau paparan plaintext key.
7. Pertahankan search/index secara lokal; jangan mengunggah plaintext index tanpa desain/persetujuan eksplisit.
8. Enkripsi backups/version content dan verifikasi restore/key association.
9. Redaksi logs, telemetry, crash reports, analytics, dan queues agar tidak membocorkan data sensitif.
10. Integrasikan AI consent boundary contracts; transmisi AI yang sebenarnya menjadi bagian Stage 07.
11. Tambahkan test keamanan E2EE sesuai Security Test Plan dan verifikasi seluruh klaim dengan bukti aktual.

### Kriteria penerimaan dan bukti 03B
Semua konten dalam cakupan dienkripsi sebelum cloud persistence/sync; tidak ada plaintext/key yang tidak diizinkan di server, storage, logs, atau backups; enrollment, multi-device, recovery, revocation, rotation, dan history terverifikasi; delegation/capability, key directory (forged/rollback/out-of-band), wrapping test vectors, lost vs compromised device, rotasi wrap epoch tanpa silent data loss, rotasi root/recovery, dan kasus tampering/wrong-key gagal dengan aman; independent review tidak memiliki blocker yang belum terselesaikan. Jalankan seluruh E2EE security tests, storage/network inspection, recovery, dan multi-device tests. Acceptance gate tetap penuh: tidak ada pelonggaran persyaratan MVP.

### Kondisi penghentian dan persetujuan
Setiap key exposure, plaintext leakage, unauthenticated ciphertext, recovery bypass, data loss, atau temuan critical dari review yang belum diselesaikan harus menghentikan pekerjaan. Jangan berimprovisasi dalam cryptography. Pemberian prompt ini mengotorisasi pelaksanaan Stage 03 sesuai ruang lingkupnya. Crypto design wajib melalui independent security review sebelum acceptance; perubahan arsitektur fundamental dan layanan berbayar tetap memerlukan keputusan/otorisasi Owner. Destructive migrations, paid services, commit, merge, dan deployment memerlukan persetujuan terpisah.
