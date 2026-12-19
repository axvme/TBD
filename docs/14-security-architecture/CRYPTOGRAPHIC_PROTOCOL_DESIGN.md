# Cryptographic Protocol Design — Stage 03A, Revision 2 (E2EE Design and Security Readiness)

**Status:** Design Ready for Independent Review — documentation/design only. Encryption is NOT implemented, NOT installed, and NOT verified. Pilihan primitif/format di dokumen ini adalah desain yang diselesaikan untuk ditinjau secara independen dan difinalisasi sebagai ADR; bukan persetujuan implementasi.
**Date:** 2026-12-19
**Revision:** Revision 2 (2026-12-19), base commit `78716bd661cfc6107a12e099e7bea1e98749c1e4`; menggantikan Revision 1 (base `b218e073e032479860989e7e9066c86026312ce2`) dan Revision 0 (base `0bdff5b0dbeb9d289f879d8e9defe259d6049f53`).
**Related:** `THREAT_MODEL.md`, `KEY_LIFECYCLE_DESIGN.md`, `METADATA_INVENTORY.md`, `INDEPENDENT_SECURITY_REVIEW_PLAN.md`, ADR-0001/0002/0004 (draft), PRD §25, Technical Architecture §15.8/§19, Security Test Plan SEC-01..SEC-09/SEC-18/SEC-19.

## 0. Ringkasan revisi 2 — temuan audit tambahan dan penanganannya

| ID | Temuan audit (desain revisi 1) | Penanganan di revisi 2 | Bagian |
|---|---|---|---|
| F-13 | `prevHash` hanya metadata server di luar signed payload; server dapat mengubahnya tanpa menggagalkan signature | `prevHash` masuk ke canonical JSON payload yang ditandatangani; `statementHash` didefinisikan atas envelope tipe 8 lengkap; genesis memakai anchor deterministik; client memverifikasi `directorySeq` + `prevHash` terhadap state lokal; aturan gap/duplikat/konflik/rollback/fork fail-closed. | §8.2–§8.5; `KEY_LIFECYCLE_DESIGN.md` §12 |
| F-14 | `account-genesis` tidak memuat public key `K-ACC-WRAP-1`; server dapat mengganti public key awal | Pendekatan A: `account-genesis` bertanda tangan root memuat `initialWrapEpoch = 1`, `initialWrapKeyId = K-ACC-WRAP-PUB:1`, `initialWrapPub`; perangkat baru memverifikasi `crypto_scalarmult_base(private key grant) == initialWrapPub`; collaborator membaca pub key dari chain bertanda tangan; rotasi selalu berantai dari epoch 1. | §8.3; `KEY_LIFECYCLE_DESIGN.md` §4, §5, §6, §12.3 |
| F-15 | Rotasi wrapping key belum berupa state machine deterministik; commit/ack tidak terikat manifest lengkap | State machine `IDLE → DRAFT → COMMITTED` (dan `DRAFT → ABORTED`) dengan statement bertanda tangan `wrap-rotation`, `wrap-rotation-commit`, `wrap-rotation-abort`, objek ack bertanda tangan, `manifestHash`, `ackSetHash`, kebijakan offline/waiver, expiry, retry, partial failure, crash recovery; server tidak dapat memalsukan commit/ack. | §8.4–§8.5; `KEY_LIFECYCLE_DESIGN.md` §7 |
| F-16 | Konflik key directory belum memiliki aturan deterministik | Matriks resolusi untuk 8 kasus (sequence sama, revocation bersaing, issuer dicabut, statement ditahan, split-view, root vs device, perangkat tertinggal, perangkat baru); pemisahan signature/otorisasi/urutan/effective time/trust anchor/split-view; root-signed supersede; konflik yang tidak dapat diselesaikan fail-closed. | `KEY_LIFECYCLE_DESIGN.md` §12.4–§12.6 |

Seluruh temuan F-01..F-16 ditangani pada tingkat desain. Hal yang masih membutuhkan reviewer dicatat di §11 dan `KEY_LIFECYCLE_DESIGN.md` §17.

## 0b. Ringkasan revisi 1 — temuan audit dan penanganannya (dipertahankan)

| ID | Temuan audit (desain revisi 0) | Penanganan di revisi 1 | Bagian |
|---|---|---|---|
| F-01 | Private key K-ACC-ID didistribusikan ke semua perangkat lewat account key bundle | K-ACC-ID diganti menjadi **K-ACC-ROOT** (root identity key). Private key root hanya ada di **recovery bundle** (disegel K-REC) dan di memori saat setup/recovery; tidak menetap di perangkat kerja. Perangkat hanya memegang **K-DEV-SIGN** dan **K-DEV-ENC**. | §4, §5; `KEY_LIFECYCLE_DESIGN.md` §3–§6 |
| F-02 | Tidak ada delegation certificate dan batas kewenangan perangkat | Ditambahkan **Device Certificate**, **Delegation Certificate**, capability (`device.enroll`, `device.revoke`, `key.rotate`), chain verifikasi ke root, dan statement yang ditandatangani di key directory. | `KEY_LIFECYCLE_DESIGN.md` §4–§6 |
| F-03 | K-ACC-WRAP satu versi, private key di semua perangkat, tanpa prosedur rotasi | K-ACC-WRAP menjadi **epoch key berversi** (`K-ACC-WRAP-<epoch>`). Prosedur rotasi lengkap: publikasi public key bertanda tangan, grant private key baru per perangkat, re-wrap seluruh resource key aktif, ack perangkat, state machine `IDLE → DRAFT → COMMITTED`/`ABORTED`, retire epoch lama. | `KEY_LIFECYCLE_DESIGN.md` §7 |
| F-04 | Device revocation, account identity rotation, account wrapping rotation, resource key rotation, dan collaborator revocation dicampur | Lima prosedur dibedakan eksplisit, dengan matriks dampak, urutan, dan bukti verifikasi masing-masing. | `KEY_LIFECYCLE_DESIGN.md` §8–§10 |
| F-05 | Lost device dan compromised device diperlakukan hampir sama | Dua jalur berbeda: **Lost device** (tidak ada bukti ekstraksi kunci) dan **Compromised device** (kunci diasumsikan bocor). Kompromi mewajibkan rotasi K-RES dan re-enkripsi konten aktif; lost device tidak wajib re-enkripsi riwayat. | `KEY_LIFECYCLE_DESIGN.md` §9 |
| F-06 | Konstruksi wrapping ambigu: `crypto_box_*`/`crypto_box_seal` disebut seolah menerima AAD | `crypto_box_*` dan `crypto_box_seal` **dilarang** untuk wrapping. Konstruksi ditetapkan: X25519 (`crypto_scalarmult`) → HKDF-SHA-256 (`crypto_kdf_hkdf_sha256_extract/expand`) → XChaCha20-Poly1305 (`crypto_aead_xchacha20poly1305_ietf_*`) dengan AAD; autentikasi pengirim lewat signature Ed25519 terpisah. | §3, §6, §7 |
| F-07 | KDF per jalur dan parameternya tidak eksplisit | Tabel KDF per jalur (konten, wrap, grant, recovery, passphrase, fingerprint) memakai fungsi libsodium tertentu dan parameter yang disimpan di header envelope. | §5, §7 |
| F-08 | AAD dan encoding envelope tidak deterministik | Layout biner envelope v1 ditetapkan byte-per-byte; AAD = `headerBytes`; signature mencakup `headerBytes` + nonce + ciphertext/payload. Aturan parse ketat, tanpa field opsional tak terautentikasi. | §8 |
| F-09 | Ancaman server jahat menyajikan public key palsu belum ditangani terukur | Root fingerprint dipin (TOFU + verifikasi out-of-band), SAS untuk enrollment, directory statement berantai hash dengan sequence monotonic, deteksi rollback/perubahan; split-view diakui belum terdeteksi penuh (key transparency = rencana). | `KEY_LIFECYCLE_DESIGN.md` §12 |
| F-10 | Perubahan key directory tidak dapat dibuktikan asalnya | Semua perubahan (device cert, revocation, rotasi wrap/root) adalah signed statement dari root atau perangkat dengan capability sah; client memverifikasi chain sebelum memakai key. | `KEY_LIFECYCLE_DESIGN.md` §12 |
| F-11 | Urutan finalisasi ADR dengan independent review tidak konsisten | Urutan ditetapkan: dokumen revisi terbaru → independent design review → penanganan temuan → **ADR difinalisasi dengan konfirmasi reviewer** → Stage 03B. | `KEY_LIFECYCLE_DESIGN.md` §17; `INDEPENDENT_SECURITY_REVIEW_PLAN.md` §1 |
| F-12 | Klaim perlindungan terhadap konten yang sudah diunduh/didekripsi belum tegas | Batas dinyatakan eksplisit di setiap prosedur: rotasi hanya melindungi akses ke depan; salinan yang sudah didekripsi penyerang tidak dapat ditarik. | `KEY_LIFECYCLE_DESIGN.md` §2, §9, §10 |

Tidak ada temuan F-01..F-12 yang dibiarkan terbuka pada tingkat desain; seluruhnya dipertahankan di revisi 2.

## 1. Prinsip desain

1. **Gunakan library terpelihara dan teraudit.** Jangan membuat primitive, algoritma, protokol kriptografi, atau konstruksi baru. Semua operasi memakai API terdokumentasi library (rekomendasi: libsodium) dan pola standar (AEAD, HKDF, X25519, Ed25519, Argon2id).
2. **Authenticated encryption wajib** untuk setiap konten, backup, dan key envelope. Tidak ada mode tanpa autentikasi.
3. **Tidak ada root key di perangkat kerja.** Root identity key hanya tersedia dari recovery material atau selama operasi setup/recovery; perangkat memakai kunci perangkat yang didelegasikan.
4. **Key wrapping memakai key agreement + KDF + AEAD dengan AAD.** API yang tidak menerima AAD tidak boleh dipakai untuk objek yang membutuhkan AAD.
5. **KDF standar per jalur:** Argon2id untuk passphrase/unlock secret; HKDF-SHA-256 untuk shared secret/key agreement; BLAKE2b (`crypto_generichash`) untuk fingerprint/checksum tampilan. Tidak ada home-grown KDF.
6. **Randomness dari CSPRNG** (`crypto.getRandomValues`/`randombytes_buf`), nonce 192-bit untuk XChaCha20-Poly1305, ephemeral X25519 baru per envelope wrapping.
7. **AEAD AAD mengikat seluruh header envelope** (versi, suite, tipe objek, account, resource, key ID, versi kunci, epoch, sender/recipient key ID, ephemeral public key).
8. **Autentikasi pengirim dan penerima eksplisit.** Penerima dibuktikan lewat X25519 DH ke public key penerima yang terdaftar; pengirim dibuktikan lewat signature Ed25519 atas header + nonce + ciphertext/payload.
9. **Envelope versioning dan algorithm agility tanpa downgrade.** Suite ID di envelope, whitelist per versi aplikasi, tidak ada negosiasi oleh server.
10. **Key separation** dengan label domain eksplisit dan tipe kunci berbeda (root signing, device signing, device agreement, account wrapping, content, backup, recovery).
11. **Failure-safe decryption:** verifikasi signature, konteks, AAD, dan AEAD tag sebelum plaintext dipakai; kegagalan = error generik, tanpa partial plaintext, tanpa fallback ke suite/versi lain.
12. **Server ciphertext-only dan tidak dipercaya untuk identitas:** server hanya menerima public key, signed statement, certificate, encrypted key envelope, dan ciphertext; server tidak dapat memalsukan signature.

## 2. Evaluasi library (snapshot riset 2026-12-19)

Fakta di bawah berasal dari registry npm, repository resmi, dokumentasi, dan laporan audit yang dikutip. Ukuran adalah perkiraan yang dilaporkan upstream/registry, bukan pengukuran bundle aplikasi ini. **Tanggal/versi adalah snapshot; verifikasi ulang sebelum Stage 03B.** Tidak ada library yang dipilih hanya karena popularitas.

| Kriteria | `libsodium-wrappers-sumo` | `@noble/ciphers` + `@noble/hashes` | WebCrypto native |
|---|---|---|---|
| Versi & rilis terakhir (terverifikasi registry, 2026-12-19) | `0.8.4`, 19 Apr 2026 | ciphers `2.5.0` (8 Des 2026), hashes `2.5.1` (18 Des 2026) | API browser; tidak ada versi npm |
| Pemelihara / repo | Frank Denis (`jedisct1`), `jedisct1/libsodium.js` (wrapper WASM/JS dari libsodium C) | Paul Miller, `paulmillr/noble-ciphers`, `paulmillr/noble-hashes` | Vendor browser (Chromium/Gecko/WebKit); implementasi berbeda per browser |
| Lisensi | ISC (npm package + libsodium) | MIT (kedua paket) | Tidak berlaku |
| Audit keamanan yang terverifikasi | Libsodium C v1.0.12/1.0.13: assessment 2017 oleh Dr. Matthew Green (Cryptography Engineering), didanai Private Internet Access; mencakup AEAD, public-key encryption, hashing, KDF, key exchange. **Tidak ditemukan audit khusus untuk wrapper JS/Emscripten/WASM atau rilis 0.8.4.** | Cure53 audit `@noble/ciphers` v1.0.0 (2024, OpenSats): menemukan isu timing side-channel AES (medium) dan risiko nonce AES-GCM variable-size (high). Cure53 audit `@noble/hashes` v1.0.0 (Jan 2022, Ethereum Foundation/Nomic Labs), sebagian komponen (termasuk Argon2) di luar scope. **Rilis 2.x saat ini belum dicakup audit tersebut.** | Tidak ada satu audit WebCrypto terpusat; kualitas bergantung vendor/browser dan algoritma |
| API & primitive | API tinggi ala C: `crypto_aead_xchacha20poly1305_ietf_*`, `crypto_scalarmult`/`crypto_scalarmult_base` (X25519), `crypto_sign_*` (Ed25519), `crypto_pwhash` (Argon2id), `crypto_kdf_hkdf_sha256_extract/expand`, `crypto_generichash` (BLAKE2b), `crypto_hash_sha256`, `crypto_box_*`, `crypto_box_seal`, `crypto_kx`. Perlu `await sodium.ready`. | Kontrol penuh level primitive: XChaCha20-Poly1305/AES-GCM/AES-KW, SHA/BLAKE, HMAC, HKDF, PBKDF2, scrypt, Argon2. **Tidak menyertakan X25519/Ed25519 di dua paket ini**; perlu `@noble/curves` terpisah. | AES-GCM, AES-KW, HKDF, PBKDF2, ECDSA/ECDH (P-256 dll.), dukungan Ed25519/X25519 belum merata. **Tidak ada XChaCha20-Poly1305, Argon2id, scrypt, sealed box, `crypto_kx`.** |
| Browser compatibility | Browser modern dengan WASM (umum) dan JS fallback; Emscripten artifact perlu diuji pada target browser/PWA. | Browser modern tanpa WASM; tree-shakeable JS/TS. | Hanya **secure context** (HTTPS/localhost); dukungan algoritma bervariasi; `CryptoKey` non-extractable tidak melindungi dari kode halaman berizin. |
| Ukuran (perkiraan) | npm unpacked ±554 KB; upstream sumo browser build ±375 KB min+gzip (JS+WASM) | Perkiraan upstream untuk import terpilih: ChaCha ±2.5 KB gzip, SHA-256 ±2.7 KB gzip; total tergantung import. | 0 KB bundle (API browser). |
| Dependensi runtime | 1 (`libsodium-sumo`); rantai trust mencakup libsodium C, Emscripten toolchain, artifact WASM | 0 runtime dependency (kedua paket) | Tidak ada dependensi npm; trust ke browser |
| Dokumentasi | README, API/sumo API docs, TypeScript declarations; API asli libsodium | README + security notes + test suite; API per primitive | MDN + W3C Web Crypto Level 2 |
| Risiko supply chain | Konsentrasi pada satu maintainer + toolchain Emscripten + artifact WASM; reproducible build belum terverifikasi | Konsentrasi pada satu maintainer; pure JS mudah di-review; signed releases/transparent builds diklaim, bukan bukti reproducible bit-for-bit | Trust ke vendor browser/update channel |
| Catatan keamanan penting | Audit C 2017 bukan audit wrapper/WASM saat ini; pin versi + hash artifact; pastikan `sodium.ready` sebelum operasi | Audit 2022/2024 mendahului v2; JS JIT/GC membuat timing resistance tidak sempurna; AES-GCM butuh disiplin nonce | Non-extractable key tidak mencegah halaman sah memakai key |

Sumber utama: [libsodium.js repo](https://github.com/jedisct1/libsodium.js), [libsodium.js sumo API](https://github.com/jedisct1/libsodium.js/blob/master/API_sumo.md), [libsodium-wrappers-sumo npm](https://www.npmjs.com/package/libsodium-wrappers-sumo), [libsodium docs](https://doc.libsodium.org/), [libsodium HKDF](https://doc.libsodium.org/doc/key_derivation/hkdf), [libsodium scalar multiplication (X25519)](https://doc.libsodium.org/doc/classical_cryptography/scalar_multiplication), [PIA libsodium assessment](https://www.privateinternetaccess.com/blog/libsodium-v1-0-12-and-v1-0-13-security-assessment), [noble-ciphers](https://github.com/paulmillr/noble-ciphers), [noble-hashes](https://github.com/paulmillr/noble-hashes), [Cure53 noble-crypto report](https://cure53.de/audit-report_noble-crypto-libs.pdf), [Cure53 hashing report](https://cure53.de/pentest-report_hashing-libs.pdf), [MDN SubtleCrypto](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto), [W3C Web Crypto](https://www.w3.org/TR/webcrypto/), [MDN CryptoKey.extractable](https://developer.mozilla.org/en-US/docs/Web/API/CryptoKey/extractable).

## 3. Rekomendasi library dan API level rendah yang benar-benar dipakai

**Rekomendasi utama (untuk independent review): `libsodium-wrappers-sumo`** sebagai library kriptografi utama, di belakang interface internal `CryptoProvider` yang tidak mengekspos API library ke domain/aplikasi. Alasan:

- Menyediakan seluruh kebutuhan MVP dalam satu library: XChaCha20-Poly1305, X25519 (`crypto_scalarmult`), Ed25519, HKDF-SHA-256, Argon2id, BLAKE2b, SHA-256.
- API level tinggi untuk primitive mengurangi kesempatan salah merangkai; `crypto_kdf_hkdf_sha256_extract/expand` tersedia di binding JS sumo (terverifikasi di `API_sumo.md`).
- XChaCha20-Poly1305 memberi nonce 192-bit sehingga random nonce aman untuk volume besar tanpa state global.
- Satu dependency runtime memudahkan audit lockfile.

**Keterbatasan dan syarat:** audit yang tersedia adalah audit libsodium C (2017), bukan wrapper JS/WASM 0.8.4; ukuran bundle lebih besar; `sodium.ready` harus di-await dan error ditangani; pin versi eksak + lockfile + verifikasi hash/integritas artifact; review supply-chain/Emscripten; target browser/PWA harus diuji dengan WASM. Tidak ada klaim bahwa memakai libsodium otomatis membuat protokol aman.

**Alternatif sekunder: `@noble/ciphers` + `@noble/hashes` + `@noble/curves`.** Pure JS tanpa WASM, bundle kecil, dependency runtime nol, mudah di-review, cocok untuk verifikasi silang interoperabilitas envelope. Keterbatasan: X25519/Ed25519 butuh paket curves terpisah; audit 2022/2024 mendahului v2; lebih banyak perakitan sendiri; JS timing resistance tidak terjamin. Jika dipakai sebagai cadangan, primitive dan layout envelope harus identik dengan spesifikasi ini dan diuji dengan test vector silang libsodium ↔ noble.

**WebCrypto native tidak direkomendasikan sebagai fondasi protokol utama.** Tidak ada XChaCha20-Poly1305/Argon2id; dukungan Ed25519/X25519 tidak merata. WebCrypto dapat dipertimbangkan kelak sebagai opsi pembungkus kunci lokal non-extractable setelah evaluasi, bukan sumber primitif protokol.

**API yang DILARANG untuk wrapping/objek ber-AAD:**

- `crypto_box_*` (termasuk `crypto_box_curve25519xchacha20poly1305_*`, `crypto_box_easy`, `crypto_box_detached`): tidak menerima parameter AAD; hanya mengikat nonce dan key. Tidak boleh dipakai untuk key envelope, backup, atau objek lain yang membutuhkan AAD.
- `crypto_box_seal` / `crypto_box_seal_open`: anonim (tanpa autentikasi pengirim) dan tanpa AAD; tidak boleh dipakai untuk enrollment, key envelope, atau wrapping.
- `crypto_kx`: melakukan key agreement dengan pembagian `rx/tx` berbasis BLAKE2b tanpa parameter konteks/domain; tidak dipakai karena context binding ada di HKDF + AAD. X25519 mentah lewat `crypto_scalarmult` dipilih agar salt/context HKDF eksplisit.
- `crypto_secretbox`, `crypto_stream_*`, `crypto_onetimeauth`: tidak dipakai untuk data konten/envelope (tidak memberikan AAD atau tidak sesuai). `crypto_generichash` hanya untuk fingerprint/checksum, bukan enkripsi.

## 4. Suite primitif (`suite = 1`)

Nama suite: `TBD-SUITE-1` = X25519 + HKDF-SHA-256 + XChaCha20-Poly1305 (IETF) + Ed25519 + Argon2id + BLAKE2b/SHA-256.

| Fungsi | Primitive | API libsodium (JS sumo) | Parameter |
|---|---|---|---|
| AEAD konten/backup/envelope | XChaCha20-Poly1305 | `crypto_aead_xchacha20poly1305_ietf_encrypt/decrypt` | Key 32 byte; nonce 24 byte random; tag 16 byte; AAD wajib |
| Content key K-RES/K-BACKUP | 256-bit random | `randombytes_buf(32)` | Per resource/backup; tidak diturunkan dari password |
| Recovery wrapping key K-REC-X | X25519 keypair | `crypto_scalarmult_base` / `crypto_scalarmult` | Public `K-REC-PUB` di directory; private hanya di recovery material pengguna; envelope K-RES tipe 4 dengan `epoch = 0` |
| Recovery sealing key K-REC-S | 256-bit random | `randombytes_buf(32)` | Hanya di recovery material; menyegek root bundle tipe 6 |
| Key agreement (wrap/grant) | X25519 | `crypto_scalarmult_base` (public), `crypto_scalarmult` (shared) | Ephemeral keypair baru per envelope; shared secret all-zero → gagal (`crypto_scalarmult` menolak titik lemah) |
| KDF dari shared secret / K-REC / passphrase-derived key | HKDF-SHA-256 | `crypto_kdf_hkdf_sha256_extract(salt, ikm)`, `crypto_kdf_hkdf_sha256_expand(32, ctx, prk)` | Salt = SHA-256 context (32 byte); ctx = label ASCII tetap per domain |
| Hash konteks / fingerprint | SHA-256 / BLAKE2b-256 | `crypto_hash_sha256`, `crypto_generichash(32, ...)` | Fingerprint root = BLAKE2b-256; context hash = SHA-256 |
| Signature pengirim / statement | Ed25519 | `crypto_sign_detached`, `crypto_sign_verify_detached` | 64 byte; domain tag `TBD-SIG-v1` |
| KDF passphrase (recovery file, device unlock) | Argon2id | `crypto_pwhash(32, pass, salt16, opslimit, memlimit, crypto_pwhash_ALG_ARGON2ID13)` | Default recovery file: `crypto_pwhash_opslimit_moderate()` / `crypto_pwhash_memlimit_moderate()`; device unlock: `opslimit_interactive()` / `memlimit_interactive()`; nilai disimpan di header; decryptor menolak nilai di bawah minimum |
| Randomness | CSPRNG | `randombytes_buf` | Tidak ada fallback ke `Math.random`; kegagalan RNG = abort |
| Pembersihan buffer | best-effort | `sodium.memzero` | Batas GC JS didokumentasikan (T-16) |

Tidak ada algoritma atau konstruksi baru. Parameter Argon2id di atas adalah default v1 yang dapat diubah reviewer/ADR sebelum Stage 03B; perubahan parameter tidak mengubah konstruksi (parameter tersimpan di header sehingga data lama tetap dapat dibuka dengan parameter lamanya).

## 5. Tabel KDF per jalur

| Jalur | Input rahasia | KDF | Salt | Info/ctx | Output | Catatan |
|---|---|---|---|---|---|---|
| Content/attachment/backup AEAD | K-RES / K-BACKUP (32B random) | Tidak ada (key langsung) | — | — | 32B AEAD key | Key separation lewat key object berbeda + AAD |
| Resource-key envelope (tipe 4) dan device-key grant (tipe 5) | `shared = crypto_scalarmult(eph_sk, recipient_pk)` | HKDF-SHA-256 extract + expand | `SHA-256("TBD-KW-CTX-v1" \|\| headerBytes)` | `"TBD-KW-KEY-v1"` (ASCII, 14 byte) | 32B wrapping key | Header memuat `ephPub`, sender/recipient key ID, epoch, keyId, keyVersion |
| Recovery bundle K-REC (tipe 6) | K-REC-S (32B random) | HKDF-SHA-256 | `SHA-256("TBD-REC-CTX-v1" \|\| headerBytes)` | `"TBD-REC-KEY-v1"` | 32B bundling key | Symmetric; tanpa DH; AEAD + AAD; plaintext = root bundle (K-ACC-ROOT private key + metadata) |
| Recovery bundle passphrase (tipe 7) | passphrase UTF-8 | Argon2id → HKDF-SHA-256 | Argon2 salt 16B random (di header); HKDF salt = `SHA-256("TBD-PW-CTX-v1" \|\| headerBytes)` | `"TBD-PW-KEY-v1"` | 32B bundling key | opslimit/memlimit/salt di header; minimum ditegakkan saat decrypt |
| Device unlock lokal (key store) | passphrase/PIN perangkat | Argon2id → AEAD wrap | Salt 16B random lokal | — | Unlock key 32B | Tidak dikirim ke server; parameter minimum sama seperti tipe 7 atau interactive sesuai ADR |
| Fingerprint/SAS tampilan | public key/account | BLAKE2b-256 (`crypto_generichash`) | — | Domain string | 32B hash | Hanya untuk verifikasi visual; bukan pengganti AEAD |

Catatan implementasi HKDF di `libsodium-wrappers-sumo`: `crypto_kdf_hkdf_sha256_extract(saltUint8Array, ikmUint8Array)` mengembalikan PRK 32 byte; `crypto_kdf_hkdf_sha256_expand(32, ctxString, prkUint8Array)` mengembalikan key. Karena `ctx` pada binding JS bertipe string, konteks biner (`headerBytes`) dimasukkan ke **salt** melalui hash, dan `ctx` tetap label ASCII tetap per domain. Ini adalah pemakaian HKDF yang sah (RFC 5869), bukan konstruksi baru.

## 6. Konstruksi key wrapping (ditutupkan ke API libsodium)

**Yang dibungkus:** hanya kunci 32 byte mentah (K-RES, K-ACC-WRAP-<epoch> private key). Tidak ada plaintext lain di envelope tipe 4/5. Isi plaintext harus tepat 32 byte; panjang lain ditolak.

**Algoritma wrap (pengirim → penerima):**

1. Pengirim memverifikasi key directory: certificate/statement penerima dan pengirim valid, chain ke root yang dipin, penerima tidak revoked, epoch/keyVersion sesuai.
2. Pengirim membuat ephemeral X25519 keypair baru (`eph_sk` 32B random, `eph_pk = crypto_scalarmult_base(eph_sk)`).
3. Bangun `headerBytes` (format §8) dengan `ephPub = eph_pk`, `senderKeyId`, `recipientKeyId`, `accountId`, `keyId`, `keyVersion`, `epoch`, `suite = 1`, `objectType = 4` atau `5`.
4. `shared = crypto_scalarmult(eph_sk, recipient_pk)`. Jika shared all-zero/error → batalkan (jangan fallback).
5. `ctxHash = crypto_hash_sha256("TBD-KW-CTX-v1" || headerBytes)`.
6. `prk = crypto_kdf_hkdf_sha256_extract(ctxHash, shared)`; `wk = crypto_kdf_hkdf_sha256_expand(32, "TBD-KW-KEY-v1", prk)`.
7. `nonce` = 24 byte random baru (`randombytes_buf`).
8. `ct = crypto_aead_xchacha20poly1305_ietf_encrypt(keyMaterial32, headerBytes, nonce, wk)`.
9. `sig = crypto_sign_detached("TBD-SIG-v1" || headerBytes || nonce || u32be(len(ct)) || ct, senderEd25519Sk)`. Signer adalah K-DEV-SIGN pengirim (dengan device cert valid) atau K-ACC-ROOT (pada jalur recovery/setup, ditandai lewat `senderKeyId` root key ID).
10. Envelope = `headerBytes || nonce || u32be(len(ct)) || ct || 0x40 || sig`. Tidak ada field lain.

**Algoritma unwrap (penerima):**

1. Parse ketat sesuai §8: magic, versi, suite, objectType, panjang field, ukuran tetap, tidak ada byte sisa/unknown. Suite/versi tak dikenal → tolak.
2. Cocokkan `recipientKeyId` dengan key ID milik perangkat/akun yang sedang membuka; cocokkan `accountId`, `objectType`, `epoch`, `keyId` dengan konteks yang diminta. Ketidakcocokan → tolak.
3. Verifikasi certificate/statement pengirim di key directory: chain ke root yang dipin, capability sesuai, belum revoked, belum melewati batas; tolak jika ada konflik/rollback (`KEY_LIFECYCLE_DESIGN.md` §12).
4. Verifikasi `crypto_sign_verify_detached(sig, "TBD-SIG-v1" || headerBytes || nonce || u32be(len(ct)) || ct, senderEd25519Pk)`. Gagal → tolak sebelum operasi kripto lain.
5. `shared = crypto_scalarmult(recipient_sk, ephPub)`; `ctxHash = SHA-256("TBD-KW-CTX-v1" || headerBytes)`; HKDF seperti di atas → `wk`.
6. `keyMaterial = crypto_aead_xchacha20poly1305_ietf_decrypt(ct, headerBytes, nonce, wk)`; tag/AAD gagal → tolak. Panjang hasil harus 32 byte.
7. Kembalikan keyMaterial ke key store (dibungkus unlock key); `sodium.memzero` pada `shared`, `prk`, `wk`, dan buffer sementara best-effort.

**Recovery bundle (tipe 6/7):** tidak memakai DH. `ikm` = K-REC (tipe 6) atau hasil Argon2id (tipe 7); `headerBytes` memuat `accountId`, `keyId = "K-REC-BUNDLE"`, `keyVersion`, `epoch`, `ephPub` = 32 byte nol (tipe 6/7), ditambah salt Argon2id/opslimit/memlimit untuk tipe 7. Konteks HKDF sesuai §5. Plaintext = canonical bytes bundle (berisi K-ACC-ROOT private key, K-ACC-WRAP epoch private key aktif, metadata key ID). Tidak ada signature terpisah; autentikasi berasal dari AEAD dengan kunci turunan K-REC/passphrase. Setelah decrypt, client memverifikasi bahwa root public key turunan cocok dengan root fingerprint yang dipin; ketidakcocokan = tolak dan tampilkan peringatan.

**Mengapa autentikasi pengirim dan penerima terpenuhi:**

- **Penerima:** hanya pemegang private key pasangan `recipient_pk` yang dapat menghitung `shared`; `recipientKeyId` dan `recipient_pk` terikat dalam certificate, `headerBytes`, dan AAD. Envelope untuk perangkat/akun lain gagal di step 2/6.
- **Pengirim:** signature Ed25519 atas `headerBytes` + nonce + ciphertext mengikat seluruh konteks dan ciphertext; server tidak dapat membuat signature tanpa private key pengirim. Receiver memverifikasi signature terhadap public key pengirim dari certificate/chain yang valid.
- **Urutan:** verifikasi signature dan chain dilakukan **sebelum** DH/AEAD decrypt; tidak ada oracle dekripsi untuk envelope yang tidak terautentikasi.

## 7. Nonce, randomness, dan batas reuse

- Setiap enkripsi AEAD (content, backup, envelope) memakai nonce 24 byte dari CSPRNG, tanpa counter, tanpa penyimpanan state global. Nonce tidak pernah dipakai ulang dengan key yang sama; peluang tabrakan acak 192-bit diabaikan untuk volume MVP.
- Setiap envelope wrap/grant memakai ephemeral X25519 baru. Private key ephemeral dihapus (`memzero`) setelah envelope dibuat.
- Kegagalan RNG (API error/ketersediaan) = operasi dibatalkan, tidak ada fallback.
- Argon2 salt 16 byte random per recovery file/device unlock; disimpan di header/lokal.
- Tidak memakai `crypto_box`/`crypto_box_seal`/AES-GCM pada suite 1. Jika suite baru menambah AES-GCM, aturan nonce-nya harus dispesifikasikan di suite baru dan ditinjau ulang.

## 8. Spesifikasi envelope v1 (byte-level)

Semua integer big-endian. `lp32(s)` = `u32be(len(bytes(s))) || bytes(s)`, dengan `s` UTF-8/ASCII dan `len <= 1024`. `headerBytes` adalah byte dari offset 0 sampai akhir `ephPub` (inklusif field kondisional tipe 7). `nonce` dan ciphertext **tidak** termasuk `headerBytes`.

| Field | Ukuran | Keterangan |
|---|---|---|
| `magic` | 4 | ASCII `TBD1` |
| `envVersion` | u8 | `1` |
| `suite` | u8 | `1` (whitelist; nilai lain ditolak) |
| `objectType` | u8 | 1 content; 2 attachment chunk; 3 backup; 4 resource-key envelope; 5 device-key grant; 6 recovery bundle (K-REC); 7 recovery bundle (passphrase); 8 signed statement |
| `flags` | u8 | `0` untuk v1; nilai lain ditolak |
| `epoch` | u16 | Epoch K-ACC-WRAP yang relevan; `0` jika tidak berlaku |
| `keyVersion` | u64 | Versi kunci/konten atau sequence statement; `0` jika tidak berlaku |
| `accountId` | lp32 | Wajib non-kosong |
| `resourceId` | lp32 | Boleh kosong (envelope perangkat/recovery/statement) |
| `keyId` | lp32 | ID kunci/objek yang dibungkus atau ID statement |
| `senderKeyId` | lp32 | Wajib untuk tipe 4/5/8; kosong untuk 1/2/3/6/7 |
| `recipientKeyId` | lp32 | Wajib untuk tipe 4/5; kosong untuk tipe lain |
| `ephPub` | 32 | X25519 ephemeral public key untuk tipe 4/5; 32 byte nol untuk tipe 1/2/3/6/7/8 |
| `argon2Salt` (tipe 7 saja) | 16 | Random per file |
| `opslimit` (tipe 7 saja) | u64 | Parameter Argon2id (disimpan agar file dapat dibuka) |
| `memlimit` (tipe 7 saja) | u64 | Parameter Argon2id; decryptor menolak di bawah minimum |
| — akhir `headerBytes` — | | |
| `nonce` | 24 | Random; tipe 1–7 |
| `ctLen` | u32 | Panjang `ct` (ciphertext + tag 16 byte) |
| `ct` | ctLen | Output AEAD; tipe 1–7 |
| `payloadLen` (tipe 8 saja) | u32 | Panjang canonical JSON payload |
| `payload` (tipe 8 saja) | payloadLen | ASCII canonical JSON, field urut tetap, tanpa spasi |
| `sigLen` | u8 | `0` (tipe 1/2/3/6/7) atau `64` (tipe 4/5/8); nilai lain ditolak |
| `signature` | sigLen | Ed25519 detached |

**AAD** = `headerBytes` untuk seluruh AEAD (tipe 1–7). Perubahan satu byte pada header (versi, suite, objectType, accountId, resourceId, keyId, keyVersion, epoch, sender/recipient ID, ephPub, parameter tipe 7) menggagalkan dekripsi.

**Pesan signature** = `ASCII("TBD-SIG-v1") || headerBytes || (untuk tipe 4/5: nonce || u32be(ctLen) || ct; untuk tipe 8: u32be(payloadLen) || payload)`. Signature Ed25519 dihitung atas byte tersebut dengan `crypto_sign_detached`.

**Aturan parse (wajib, fail-closed):**

- Tolak jika total panjang tidak tepat sama dengan hasil parse (tidak ada trailing bytes), ada nilai `sigLen`/`flags`/`envVersion`/`suite`/`objectType` di luar daftar, panjang field melebihi batas, atau `lp32` memuat byte NUL/UTF-8 invalid (field ID hanya ASCII).
- Verifikasi signature memakai **byte yang diterima**, bukan hasil re-serialisasi; parse dilakukan setelah signature valid (kecuali parsing batas panjang untuk membaca struktur).
- Untuk tipe 8 (statement), `payload` adalah canonical JSON v1: UTF-8/ASCII, tanpa whitespace, key berurutan tetap per `statementType`, integer desimal (unix detik/u64), byte kunci/base64url tanpa padding (32/64 byte), tanpa field duplikat/unknown. Parser menolak field duplikat/unknown.
- Tidak ada field opsional tak terautentikasi. Perluasan hanya lewat `envVersion`/`suite` baru yang ditambahkan ke whitelist aplikasi.

### 8.1 Tata letak envelope tipe 8 (statement) — koreksi revisi 2

Untuk `objectType = 8`, field `nonce` (24), `ctLen` (u32), dan `ct` **tidak ada**. Layout lengkap:

`headerBytes || payloadLen(u32be) || payload(payloadLen byte ASCII canonical JSON) || sigLen(0x40) || signature(64 byte)`

- `headerBytes` mengikuti tabel §8 sampai akhir `ephPub`: `magic = TBD1`, `envVersion = 1`, `suite = 1`, `objectType = 8`, `flags = 0`, `epoch = 0`, `keyVersion = directorySeq`, `accountId` = account pemilik, `resourceId = ""`, `keyId = statementType` (ASCII, mis. `wrap-rotation`), `senderKeyId = issuerKeyId`, `recipientKeyId = ""`, `ephPub` = 32 byte nol.
- `payload` = canonical JSON statement v1 (§8.2). `signature` = Ed25519 detached oleh issuer.
- **Pesan signature (tipe 8)** = `ASCII("TBD-SIG-v1") || headerBytes || u32be(payloadLen) || payload`. Signature mengikat: protocol/domain tag, `envVersion`, `suite`, `objectType`, `accountId`, `keyId` (= statementType), `senderKeyId` (= issuerKeyId), `keyVersion` (= directorySeq), seluruh payload termasuk `prevHash`, `statementType`, `issuerKind`, `issuedAt`, `supersedes`, dan `body`.
- **Pemeriksaan silang wajib:** `header.accountId == payload.accountId`, `header.keyId == payload.statementType`, `header.senderKeyId == payload.issuerKeyId`, `header.keyVersion == payload.directorySeq`. Ketidakcocokan = tolak.
- **`statementHash`** = `base64url_nopad(SHA-256(ASCII("TBD-STATEMENT-HASH-v1") || envelopeBytesTipe8))`, dengan `envelopeBytesTipe8` = byte envelope lengkap dari `magic` sampai byte terakhir `signature` (tanpa framing transport). Hash dihitung atas **byte yang diterima** setelah signature valid.

### 8.2 Canonical JSON statement v1 (byte-level)

Aturan encoding (sama dengan §8): ASCII/UTF-8, tanpa whitespace, tanpa BOM, tanpa newline, key berurutan tetap persis seperti daftar, tanpa field duplikat/unknown, integer desimal tanpa leading zero (non-negatif, `u64`), string hanya ASCII yang diizinkan per field, byte 16/32 byte di-encode **base64url tanpa padding** (`b64u16`, `b64u32`). Urutan key objek `body` juga tetap per tipe. Parser menolak urutan/encoding lain (fail-closed); tidak ada re-serialisasi sebelum verifikasi signature.

**Header statement (common fields), urutan tetap:**

```
{"v":1,"protocol":"TBD-STATEMENT-v1","statementType":"<type>","accountId":"<id>","directorySeq":<u64>,"prevHash":"<b64u32>","issuerKeyId":"<keyId>","issuerKind":"root"|"device","issuedAt":<u64>,"supersedes":["<b64u32>",...],"body":{<body per tipe>}}
```

- `supersedes` selalu ada; array kosong `[]` untuk statement normal. Hanya statement yang ditandatangani root yang boleh berisi hash statement lain (§8.5, `KEY_LIFECYCLE_DESIGN.md` §12.4).
- `issuedAt` hanya untuk tampilan/expiry; **bukan** dasar pengurutan. Pengurutan hanya `directorySeq` + `prevHash`.
- **`prevHash` wajib berada di dalam payload ini** dan karena itu tercakup signature. Server tidak memiliki field `prevHash` yang dipercaya; record `prevHash` di server (bila ada) hanya salinan yang harus sama dengan `payload.prevHash` dan diabaikan client saat verifikasi.
- **Aturan genesis (`directorySeq = 1`, `statementType = account-genesis`):** `prevHash = b64u32(BLAKE2b-256(ASCII("TBD-STATEMENT-GENESIS-v1") || rootPub || ASCII(accountId)))` memakai `crypto_generichash(32, ...)`. Anchor ini deterministik dari identitas akun/root dan tidak disediakan server. Genesis dengan anchor salah, `directorySeq != 1`, atau tipe selain `account-genesis` ditolak.
- **Untuk `directorySeq > 1`:** `prevHash == statementHash(statement pada directorySeq - 1)` yang sudah diterima dan diverifikasi client.

### 8.3 Daftar statement v1 dan `body` (urutan key tetap)

| `statementType` | `body` (urutan key tetap) | Issuer yang sah |
|---|---|---|
| `account-genesis` | `{"rootPub":b64u32,"recoveryPub":b64u32,"initialWrapEpoch":1,"initialWrapKeyId":"K-ACC-WRAP-PUB:1","initialWrapPub":b64u32,"suite":1,"envVersion":1,"createdAt":u64}` | K-ACC-ROOT (perangkat 1 saat setup; `directorySeq = 1`) |
| `device-cert` | `{"deviceId":"<uuid>","deviceSignPub":b64u32,"deviceEncPub":b64u32,"capabilities":[subset `device.enroll`,`device.revoke`,`key.rotate` urut alfabet],"delegationDepth":0\|1\|2}` | Root, atau device dengan capability yang diperlukan dan depth tersisa |
| `revocation` | `{"deviceId":"<uuid>","deviceCertHash":b64u32,"reason":"<enum>","effectiveAt":u64}` | Root, atau device dengan `device.revoke` |
| `wrap-rotation` (DRAFT) | `{"rotationNonce":b64u16,"oldEpoch":u16,"newEpoch":u16,"oldPub":b64u32,"newPub":b64u32,"reason":"<enum>","expiresAt":u64,"targetManifestHash":b64u32,"newManifestHash":b64u32,"grants":[{"deviceId":"...","deviceEncKeyId":"...","grantEnvelopeHash":b64u32},...]}`; `grants` urut naik `deviceId` | Root, atau device dengan `key.rotate` |
| `wrap-rotation-commit` | `{"rotationId":b64u32,"oldEpoch":u16,"newEpoch":u16,"newPub":b64u32,"manifestHash":b64u32,"ackSetHash":b64u32,"ackCount":u32,"offlineWaivers":[{"deviceId":"...","reason":"<enum>"},...]}`; `offlineWaivers` urut naik `deviceId` | Root, atau device dengan `key.rotate` (issuer DRAFT yang sama atau issuer aktif lain; lihat state machine) |
| `wrap-rotation-abort` | `{"rotationId":b64u32,"reason":"<enum>"}` | Issuer DRAFT, root, atau device dengan `key.rotate` setelah `expiresAt` |
| `root-rotation` | `{"oldRootPub":b64u32,"newRootPub":b64u32,"recoveryBundleKeyId":"<id>"}` | K-ACC-ROOT lama (signature) **dan** konfirmasi fingerprint root baru out-of-band oleh pengguna di setiap perangkat |
| `recovery-rotation` | `{"oldRecoveryPub":b64u32,"newRecoveryPub":b64u32,"newRecoveryBundleKeyId":"<id>"}` | K-ACC-ROOT (dari recovery console) |

- **`rotationId`** = `statementHash` statement `wrap-rotation` (DRAFT) yang bersangkutan. Statement commit/abort dan objek ack merujuk nilai ini; DRAFT tidak memuat `rotationId` di payload (menghindari referensi diri).
- **`account-genesis` adalah satu-satunya sumber `K-ACC-WRAP-PUB:1` (F-14).** `initialWrapPub` adalah X25519 public key 32 byte dari private key `K-ACC-WRAP-1`, ditandatangani root bersama `rootPub` dan `recoveryPub` dalam satu statement. Epoch 1 hanya sah dari genesis ini; epoch berikutnya hanya dari `wrap-rotation-commit` berantai mulai epoch 1.
- **`targetManifestHash` / `newManifestHash` (F-15):** manifest enumerasi seluruh envelope yang harus di-re-wrap. Definisi byte-level: untuk setiap entri terurut naik berdasarkan hash entri, `oldEntryHash = SHA-256(ASCII("TBD-REWRAP-OLD-ENTRY-v1") || lp32(keyId) || u64be(keyVersion) || SHA-256(oldEnvelopeBytes))` dan `newEntryHash = SHA-256(ASCII("TBD-REWRAP-NEW-ENTRY-v1") || lp32(keyId) || u64be(keyVersion) || SHA-256(newEpochEnvelopeBytesTipe4) || SHA-256(recoveryEnvelopeBytesTipe4))`; `targetManifestHash = SHA-256(ASCII("TBD-REWRAP-OLD-v1") || konkatenasi 32-byte oldEntryHash terurut)`; `newManifestHash = SHA-256(ASCII("TBD-REWRAP-NEW-v1") || konkatenasi 32-byte newEntryHash terurut)`. Manifest mencakup setiap K-RES/K-BACKUP aktif yang wajib tetap tersedia dan envelope `K-REC-PUB` pasangannya. Tidak ada hash manifest yang disediakan server; client menghitungnya dari envelope yang diterima.
- **Objek ack (di luar ledger, F-15):** perangkat penerima membuat canonical JSON terpisah (domain `TBD-ACK-v1`) yang ditandatangani `K-DEV-SIGN` perangkat; ack **bukan** statement ber-`directorySeq` sehingga banyak perangkat tidak berebut sequence. Payload canonical (urutan tetap): `{"v":1,"protocol":"TBD-ACK-v1","rotationId":b64u32,"accountId":"...","newEpoch":u16,"manifestHash":b64u32,"manifestDirectorySeq":u64,"manifestStatementHash":b64u32,"deviceId":"...","deviceKeyId":"...","grantEnvelopeHash":b64u32,"grantVerified":true,"grantPubKeyMatches":true,"smokeTest":{"result":"pass","sampleKeyId":"...","sampleEnvelopeHash":b64u32},"ackedAt":u64}`. Signature = Ed25519 atas `ASCII("TBD-SIG-v1") || ASCII("TBD-ACK-v1") || u32be(len(json)) || json`. `ackHash = SHA-256(ASCII("TBD-ACK-HASH-v1") || json || signature)`; `ackSetHash = SHA-256(ASCII("TBD-ACKSET-v1") || konkatenasi 32-byte ackHash terurut naik)`; `ackCount` = jumlah ack dalam set. Ack mengikat `rotationId`, `newEpoch`, `manifestHash`, `manifestDirectorySeq`, hasil verifikasi grant, dan hasil smoke test.

### 8.4 Verifikasi statement oleh client (urutan wajib, fail-closed)

1. Parse struktur ketat §8.1 (panjang, magic, versi, tipe, `sigLen = 64`); tolak byte sisa/unknown.
2. Verifikasi signature Ed25519 atas byte yang diterima memakai `issuerKeyId` dari state terverifikasi (root yang dipin atau device cert di chain yang sudah diterima). Gagal → tolak, tidak ada perubahan state.
3. Parse canonical JSON §8.2; verifikasi urutan/encoding, cross-check header↔payload (§8.1), whitelist `statementType`, `protocol = TBD-STATEMENT-v1`.
4. Verifikasi **trust anchor**: root fingerprint yang dipin cocok dengan `rootPub` aktif; untuk `root-rotation`, konfirmasi fingerprint baru out-of-band wajib sebelum root baru dipakai.
5. Verifikasi **otorisasi issuer pada state sebelum statement** (capability, `delegationDepth`, cert belum revoked pada posisi itu; lihat `KEY_LIFECYCLE_DESIGN.md` §12.4–§12.5). Signature valid saja tidak cukup.
6. Verifikasi **urutan**: `directorySeq == state.lastSeq + 1` dan `prevHash == state.lastHeadHash` (atau anchor genesis untuk seq 1). Gagal karena gap → tahan; karena `prevHash` salah/rollback/fork → tolak dan tandai konflik.
7. Terapkan aturan tipe (`account-genesis` satu-satunya seq 1; `wrap-rotation` hanya dari epoch aktif; commit hanya dengan manifest + ack lengkap; `supersedes` hanya root-signed). Hitung `statementHash`, perbarui state atomik (transaksi lokal), pin `lastSeq/lastHeadHash`.

### 8.5 Perilaku statement hilang, duplikat, konflik, rollback, fork

| Kondisi | Deteksi | Perilaku client |
|---|---|---|
| **Missing statement (gap)** | Server mengirim seq > `lastSeq + 1`, atau `prevHash` merujuk statement tak dikenal | Jangan maju; jangan terapkan statement setelah gap; state lokal tetap; status "directory belum sinkron"; minta statement yang hilang; gagal-closed untuk operasi baru (trust perangkat, epoch baru, commit rotasi). Baca konten yang sudah dipercaya tetap boleh. |
| **Duplikat identik** | `directorySeq` dan `statementHash` sama byte-per-byte | Idempoten: abaikan. |
| **Konflik / fork** | Dua statement berbeda valid untuk `directorySeq` yang sama (hash berbeda), atau `prevHash` berbeda dari `lastHeadHash` di seq ≤ `lastSeq` | Fail-closed: jangan terapkan salah satu; bekukan kemajuan directory; tampilkan peringatan keamanan; hanya statement root-signed dengan `supersedes` atau root-signed di seq berikutnya yang dapat menyelesaikan; jika tidak → recovery/verifikasi out-of-band. |
| **Rollback** | Server menyajikan head dengan `directorySeq < lastSeq` atau hash head berbeda pada seq ≤ `lastSeq` | Tolak; jangan turunkan state; jangan hapus state lokal; peringatan keamanan; perlakukan sebagai split-view/fork sampai terbukti sebaliknya. |
| **Fork permanen / root equivocation** | Dua statement root-signed berbeda pada seq yang sama, atau dua head root-valid yang bercabang | Tidak dapat diselesaikan secara aman → fail-closed; minta verifikasi fingerprint out-of-band/recovery; jangan pakai kunci atau commit baru sampai selesai. |

Directory = urutan statement yang masing-masing ditandatangani dan berantai hash; `directorySeq` naik satu per statement per akun. Server hanya dapat menyimpan/menyajikan atau menahan statement; perubahan satu byte pada `prevHash`, payload, atau header menggagalkan signature. Aturan lengkap konflik dan trust awal ada di `KEY_LIFECYCLE_DESIGN.md` §12.

## 9. Signing dan verifikasi objek

| Objek | Enkripsi | Signature wajib | Verifikasi sebelum pakai |
|---|---|---|---|
| Konten (1), attachment chunk (2), backup (3) | AEAD K-RES/K-BACKUP, AAD header | Tidak (integritas dari AEAD + envelope kunci yang bertanda tangan) | AAD cocok, keyId/keyVersion/resourceId cocok, AEAD valid |
| Resource-key envelope (4) | AEAD wrapping key (X25519+HKDF), AAD header | Ya, sender K-DEV-SIGN atau K-ACC-ROOT | Chain sender, recipient = `K-ACC-WRAP-PUB:<epoch>` aktif **atau** `K-REC-PUB` (`epoch = 0`), epoch aktif, signature, AEAD |
| Device-key grant (5) | AEAD wrapping key (X25519+HKDF), AAD header | Ya, issuer K-DEV-SIGN (chain) atau K-ACC-ROOT | recipient=own device K-DEV-ENC, epoch aktif, capability `key.rotate`/enrollment sesuai, signature, AEAD |
| Recovery bundle (6/7) | AEAD K-REC/passphrase-derived | Tidak | AEAD valid, root pubkey cocok dengan pinned fingerprint, keyId/account cocok |
| Signed statement (8) | Tidak dienkripsi (public) | Ya | Signature dengan issuer dari state terverifikasi, canonical JSON §8.2, `prevHash` di dalam payload cocok dengan `lastHeadHash`, sequence = terakhir + 1, issuer authorized pada state sebelum statement, belum revoked, tidak rollback/konflik, trust anchor pin cocok |
| Rotation ack object (`TBD-ACK-v1`) | Tidak dienkripsi (public) | Ya, K-DEV-SIGN perangkat | Signature ack valid, perangkat aktif pada state sebelum commit, `rotationId`/`newEpoch`/`manifestHash`/`manifestDirectorySeq` cocok dengan DRAFT, `grantVerified = grantPubKeyMatches = true`, smoke test `pass`, masuk `ackSetHash` commit |

**Aturan kegagalan (semua tipe):** error generik ke UI (tanpa membedakan padding/tag/secret), kode internal terklasifikasi untuk audit lokal, plaintext tidak pernah ditulis sebagian, data lama tidak ditimpa, status tidak ditandai Synced, tidak ada retry dengan suite/versi lebih lemah, tidak ada fallback ke `crypto_box`/sealed box.

## 10. Kesesuaian dengan arsitektur yang disetujui

- **Modular Monolith:** `CryptoProvider` adalah modul internal di `packages`/`apps/web` (diputuskan di Stage 03B); tidak ada pemanggilan library langsung dari komponen UI/domain. API hanya menerima envelope, metadata minimum, public key, certificate, dan signed statement.
- **Service Abstraction/Adapter:** library crypto di belakang adapter; provider storage/AI/OAuth tetap adapter terpisah; envelope versioning memudahkan algorithm agility tanpa mengubah domain model.
- **Local-first:** enkripsi/dekripsi hanya di client; server tidak menjadi jalur dekripsi; offline editing memakai kunci lokal yang sudah diunlock.

## 11. Keputusan yang masih membutuhkan reviewer/ADR (tidak mengubah konstruksi)

1. Benchmark Argon2id pada perangkat target dan konfirmasi parameter default v1 (moderate untuk recovery, interactive untuk unlock) atau penyesuaian dengan batas bawah yang sama.
2. Konfirmasi layout envelope v1 (binary) dan canonical JSON statement terhadap kebutuhan implementasi/kompatibilitas; perubahan harus mempertahankan AAD/signature binding atau menaikkan `envVersion`.
3. Pilihan akhir `libsodium-wrappers-sumo` vs noble curves sebagai implementasi (test vector silang wajib).
4. Key transparency log (Merkle append-only, inclusion/consistency proof) sebagai mitigasi split-view — **rencana**, bukan jaminan MVP (`KEY_LIFECYCLE_DESIGN.md` §12).
5. Batas `delegationDepth` dan capability default perangkat; kebijakan rotasi terjadwal; webAuthn/hardware-backed key sebagai peningkatan.
6. Kesiapan transisi pasca-kuantum (libsodium menyediakan `crypto_kem`); bukan bagian MVP, dicatat sebagai risiko jangka panjang.
7. Retensi envelope/statement setelah revoke/rotate (operasional; `METADATA_INVENTORY.md`).
8. Konfirmasi apakah statement ledger (satu chain global per akun) cukup untuk MVP atau perlu per-issuer sub-ledger; revisi 2 menetapkan chain global dengan aturan konflik fail-closed dan root-signed `supersedes`.
9. Nilai `expiresAt` default DRAFT rotasi, batas ukuran manifest/daftar grant, dan kebijakan `offlineWaivers` (default revisi 2: waiver eksplisit pengguna, tercatat di commit).
10. Kesetaraan test vector libsodium ↔ noble untuk canonical JSON statement, `statementHash`, manifest hash, dan ack hash.

## 12. Hal yang belum diverifikasi / batas

- Belum ada dependency kriptografi yang ditambahkan; `pnpm-lock.yaml` tidak memuat libsodium atau noble (diverifikasi Stage 03A Revision 2, base `78716bd`).
- Belum ada benchmark Argon2id/ukuran bundle pada perangkat target, belum ada uji browser matrix/PWA, belum ada uji test vector, belum ada audit supply-chain artifact.
- Audit library yang dikutip tidak otomatis mengaudit protokol/envelope/integrasi kita; independent review desain dan implementasi wajib.
- Status Stage 03A Revision 2: **Design Ready for Independent Review**; bukan E2EE Verified atau Implementation Accepted.
