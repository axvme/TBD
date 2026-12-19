# Cryptographic Protocol Design — Stage 03A (E2EE Design and Security Readiness)

**Status:** Design Ready for Independent Review — documentation/design only. Encryption is NOT implemented, NOT installed, and NOT verified. Pilihan primitif/format di dokumen ini adalah rekomendasi desain untuk ditinjau secara independen dan difinalisasi sebagai ADR; bukan persetujuan implementasi.
**Date:** 2026-12-19
**Base commit:** `0bdff5b0dbeb9d289f879d8e9defe259d6049f53`
**Related:** `THREAT_MODEL.md`, `KEY_LIFECYCLE_DESIGN.md`, `METADATA_INVENTORY.md`, `INDEPENDENT_SECURITY_REVIEW_PLAN.md`, ADR-0001/0002/0004 (draft), PRD §25, Technical Architecture §15.8/§19.

## 1. Prinsip desain

1. **Gunakan library terpelihara dan teraudit.** Jangan membuat primitive, algoritma, protokol kriptografi, atau konstruksi baru. Semua operasi memakai API library yang sudah dikenal (mis. libsodium/noble) dan konstruksi standar (AEAD, KDF, key wrapping) yang diaudit independen.
2. **Authenticated encryption wajib** untuk setiap konten dan key envelope. Tidak ada mode tanpa autentikasi.
3. **Key derivation memakai KDF standar** (Argon2id untuk passphrase/unlock secret; HKDF/BLAKE2b untuk pemisahan kunci dari secret acak/hasil key agreement). Tidak ada home-grown KDF.
4. **Key wrapping terautentikasi** dan mengikat konteks (AAD) ke resource, versi, pengirim, penerima.
5. **Randomness dari CSPRNG** (`crypto.getRandomValues`/library `randombytes_buf`), nonce 192-bit untuk XChaCha20-Poly1305 agar aman dengan random nonce. Tidak ada counter/randomness buatan sendiri.
6. **AEAD AAD wajib** mengikat versi envelope, suite algoritma, jenis objek, account/workspace/resource ID, key ID, nomor versi, dan ID penerima/pengirim yang relevan.
7. **Envelope versioning** eksplisit; client menolak versi/suite yang tidak dikenal atau tidak didukung.
8. **Algorithm agility** tanpa downgrade: suite ID di envelope, daftar suite yang diterima ditetapkan oleh versi aplikasi; tidak ada negosiasi bebas oleh server.
9. **Key separation:** kunci untuk signing, key agreement, wrapping, content encryption, backup, dan recovery berbeda; diturunkan/dipakai dengan label domain yang eksplisit.
10. **Forward compatibility:** format envelope dapat diperluas (field opsional) dan versi baru tidak merusak data lama; data lama tetap dapat didekripsi dengan suite lamanya selama didukung.
11. **Failure-safe decryption:** verifikasi autentikasi sebelum plaintext dipakai/commit; kegagalan = error, tidak menimpa data asli, tidak mengembalikan partial plaintext, tidak menandai Synced.
12. **Server ciphertext-only:** server tidak pernah menerima plaintext content, plaintext content key, private key, atau recovery material pada jalur normal.

## 2. Evaluasi library (snapshot riset 2026-12-19)

Fakta di bawah berasal dari registry npm, repository resmi, dokumentasi, dan laporan audit yang dikutip. Ukuran adalah perkiraan yang dilaporkan upstream/registry, bukan pengukuran bundle aplikasi ini. **Tanggal/versi adalah snapshot; verifikasi ulang sebelum Stage 03B.** Tidak ada library yang dipilih hanya karena popularitas.

| Kriteria | `libsodium-wrappers-sumo` | `@noble/ciphers` + `@noble/hashes` | WebCrypto native |
|---|---|---|---|
| Versi & rilis terakhir (terverifikasi registry, 2026-12-19) | `0.8.4`, 19 Apr 2026 | ciphers `2.5.0` (8 Des 2026), hashes `2.5.1` (18 Des 2026) | API browser; tidak ada versi npm |
| Pemelihara / repo | Frank Denis (`jedisct1`), `jedisct1/libsodium.js` (wrapper WASM/JS dari libsodium C) | Paul Miller, `paulmillr/noble-ciphers`, `paulmillr/noble-hashes` | Vendor browser (Chromium/Gecko/WebKit); implementasi berbeda per browser |
| Lisensi | ISC (npm package + libsodium) | MIT (kedua paket) | Tidak berlaku (API browser) |
| Audit keamanan yang terverifikasi | Libsodium C v1.0.12/1.0.13: assessment 2017 oleh Dr. Matthew Green (Cryptography Engineering), didanai Private Internet Access; mencakup AEAD, public-key encryption, hashing, KDF, key exchange. **Tidak ditemukan audit khusus untuk wrapper JS/Emscripten/WASM atau rilis 0.8.4.** | Cure53 audit `@noble/ciphers` v1.0.0 (2024, OpenSats): menemukan isu timing side-channel AES (medium) dan risiko nonce AES-GCM variable-size (high). Cure53 audit `@noble/hashes` v1.0.0 (Jan 2022, Ethereum Foundation/Nomic Labs), sebagian komponen (termasuk Argon2) di luar scope. **Rilis 2.x saat ini belum dicakup audit tersebut.** | Tidak ada satu audit WebCrypto terpusat; kualitas bergantung vendor/browser dan algoritma |
| API & primitive | API tinggi ala C: `crypto_aead_xchacha20poly1305_ietf_*`, `crypto_box_*`, `crypto_box_seal`, `crypto_kx`, `crypto_sign_*` (Ed25519), `crypto_pwhash` (Argon2id), `crypto_generichash` (BLAKE2b), `crypto_kdf`, HKDF. Perlu `await sodium.ready`. | Kontrol penuh level primitive: XChaCha20-Poly1305/AES-GCM/AES-KW, SHA/BLAKE, HMAC, HKDF, PBKDF2, scrypt, Argon2. **Tidak menyertakan X25519/Ed25519 di dua paket ini**; perlu paket noble curves terpisah (`@noble/curves`) untuk key agreement/signature. | AES-GCM, AES-KW, HKDF, PBKDF2, ECDSA/ECDH (P-256 dll.), sesuai dukungan browser untuk Ed25519/X25519 (spec Level 2; dukungan belum merata). **Tidak ada XChaCha20-Poly1305, Argon2id, scrypt, sealed box, `crypto_kx`.** |
| Browser compatibility | Browser modern dengan WASM (umum) dan JS fallback; Emscripten artifact perlu diuji pada target browser/PWA. | Browser modern tanpa WASM; tree-shakeable JS/TS; tidak butuh secure context untuk primitif JS. | Hanya **secure context** (HTTPS/localhost); dukungan algoritma bervariasi; `CryptoKey` non-extractable dapat dipakai tetapi tidak melindungi dari kode halaman berizin. |
| Ukuran (perkiraan) | npm unpacked ±554 KB; upstream sumo browser build ±375 KB min+gzip (JS+WASM) | Perkiraan upstream untuk import terpilih: ChaCha ±2.5 KB gzip, SHA-256 ±2.7 KB gzip; total tergantung import. | 0 KB bundle (API browser). |
| Dependensi runtime | 1 (`libsodium-sumo`); rantai trust mencakup libsodium C, Emscripten toolchain, artifact WASM yang dipublikasikan | 0 runtime dependency (kedua paket) | Tidak ada dependensi npm; trust ke browser |
| Dokumentasi | README, API/sumo API docs, TypeScript declarations; API asli libsodium | README + security notes + test suite; API per primitive | MDN + W3C Web Crypto Level 2 |
| Risiko supply chain | Konsentrasi pada satu maintainer + toolchain Emscripten + artifact WASM; reproducible build belum terverifikasi | Konsentrasi pada satu maintainer; pure JS mudah di-review; signed releases/transparent builds diklaim, bukan bukti reproducible bit-for-bit | Trust ke vendor browser/update channel; kerentanan browser di luar kendali aplikasi |
| Catatan keamanan penting | Audit C 2017 bukan audit wrapper/WASM saat ini; pin versi + hash artifact; pastikan `sodium.ready` sebelum operasi | Audit 2022/2024 mendahului v2; proyek mengingatkan JS JIT/GC membuat timing resistance tidak sempurna; pilihan AES-GCM butuh disiplin nonce | Non-extractable key tidak mencegah halaman sah memakai key; operasi tetap bisa diekstrak/dipakai oleh script yang berjalan di origin |

Sumber utama: [libsodium.js repo](https://github.com/jedisct1/libsodium.js), [libsodium-wrappers-sumo npm](https://www.npmjs.com/package/libsodium-wrappers-sumo), [libsodium docs](https://doc.libsodium.org/), [PIA libsodium assessment](https://www.privateinternetaccess.com/blog/libsodium-v1-0-12-and-v1-0-13-security-assessment), [noble-ciphers](https://github.com/paulmillr/noble-ciphers), [noble-hashes](https://github.com/paulmillr/noble-hashes), [Cure53 noble-crypto report](https://cure53.de/audit-report_noble-crypto-libs.pdf), [Cure53 hashing report](https://cure53.de/pentest-report_hashing-libs.pdf), [MDN SubtleCrypto](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto), [W3C Web Crypto](https://www.w3.org/TR/webcrypto/), [MDN CryptoKey.extractable](https://developer.mozilla.org/en-US/docs/Web/API/CryptoKey/extractable).

## 3. Rekomendasi library dan alasan

**Rekomendasi utama (untuk independent review): `libsodium-wrappers-sumo` sebagai library kriptografi utama**, dibungkus interface internal `CryptoProvider` yang tidak mengekspos API library ke domain/aplikasi. Alasan:

- Menyediakan seluruh kebutuhan MVP dalam satu library terkelola: XChaCha20-Poly1305 (AEAD), X25519 key agreement/wrapping, Ed25519 signature, Argon2id, HKDF/BLAKE2b KDF, `crypto_kx`, `crypto_box`, sealed box.
- API level tinggi mengurangi kesempatan salah merangkai primitif (nonce, key agreement, padding, combiners) dibanding menyusun sendiri di atas WebCrypto atau noble.
- XChaCha20-Poly1305 memberi nonce 192-bit sehingga random nonce aman untuk volume besar tanpa state global; tidak memerlukan AES hardware atau disiplin counter ketat seperti AES-GCM.
- Tidak membuat primitive baru: semua operasi memakai fungsi libsodium yang sudah dikenal dan diaudit pada level C.
- Satu dependency runtime memudahkan audit dan lockfile.

**Keterbatasan dan syarat:** audit yang tersedia adalah audit libsodium C (2017), bukan wrapper JS/WASM 0.8.4; ukuran bundle lebih besar; `sodium.ready` harus di-await dan error ditangani; pin versi eksak + lockfile + verifikasi hash/integritas artifact; review supply-chain/Emscripten; target browser/PWA harus diuji dengan WASM. Tidak ada klaim bahwa memakai libsodium otomatis membuat protokol aman — keamanan bergantung pada desain envelope, manajemen kunci, AAD, integrasi, dan review independen.

**Alternatif sekunder: `@noble/ciphers` + `@noble/hashes` (+ `@noble/curves` jika perlu)**. Alasan: pure JS/TS tanpa WASM, bundle kecil, dependency runtime nol, mudah di-review, cocok bila WASM bermasalah di target browser/PWA atau untuk verifikasi silang interoperabilitas envelope. Keterbatasan: dua paket inti tidak menyediakan X25519/Ed25519; audit 2022/2024 mendahului v2; perlu memilih/menyusun konstruksi wrapping sendiri di atas primitive (lebih banyak permukaan kesalahan); kecepatan JS lebih rendah untuk data besar; JS timing resistance tidak terjamin. Jika dipilih sebagai cadangan, gunakan hanya primitive stabil yang terdokumentasi, bukan AES-GCM tanpa disiplin nonce; dan tetap through `CryptoProvider` yang sama.

**WebCrypto native tidak direkomendasikan sebagai fondasi protokol utama.** Alasan: tidak menyediakan XChaCha20-Poly1305 maupun Argon2id; dukungan Ed25519/X25519 tidak merata; memerlukan perakitan sendiri format envelope/AAD/wrapping; perilaku implementasi berbeda per browser; kunci non-extractable tidak melindungi dari kode berizin di origin. WebCrypto dapat dipertimbangkan sebagai **opsi tambahan untuk penyimpanan kunci lokal non-extractable** (mis. membungkus key material lokal dengan AES-GCM key non-extractable di IndexedDB) setelah evaluasi kompatibilitas, tetapi tidak menjadi sumber primitif protokol E2EE. Keputusan akhir tetap melalui independent review dan ADR.

**Tidak direkomendasikan:** TweetNaCl.js (kurang primitive modern seperti XChaCha20/Argon2, API lama), implementasi kriptografi buatan sendiri, atau kombinasi library tanpa envelope versioning.

## 4. Rekomendasi suite primitif (draft untuk review)

| Fungsi | Primitive yang diusulkan | Library/API contoh | Catatan |
|---|---|---|---|
| AEAD konten | XChaCha20-Poly1305 (IETF) | libsodium `crypto_aead_xchacha20poly1305_ietf_encrypt/decrypt` | Nonce 192-bit random per envelope; tag 128-bit; AAD wajib |
| Content key | 256-bit random | `randombytes_buf` | Per resource; tidak diturunkan dari password |
| Key agreement/wrapping | X25519 + KDF + XChaCha20-Poly1305 (authenticated box) | libsodium `crypto_box_curve25519xchacha20poly1305_*` atau `crypto_scalarmult` + HKDF + AEAD dengan AAD | Jangan gunakan sealed box tanpa autentikasi pengirim untuk enrollment; gunakan envelope bertanda tangan/terikat identitas |
| Identity signing | Ed25519 | `crypto_sign_*` | Menandatangani device certificate/key directory/enrollment |
| KDF dari secret acak/key agreement | HKDF-SHA-256 atau BLAKE2b keyed (`crypto_generichash`) | libsodium `crypto_kdf`/`crypto_generichash`/`crypto_kdf_hkdf_sha256` | Label domain + context; satu arah; key separation |
| KDF passphrase/unlock/recovery file | Argon2id | libsodium `crypto_pwhash` (interactive/moderate params) | Parameter ditinjau berdasarkan perangkat target; salt random per file |
| Randomness | CSPRNG | `crypto.getRandomValues` / `randombytes_buf` | Jangan fallback ke Math.random; uji ketersediaan |
| Hash/checksum format recovery | SHA-256/BLAKE2b untuk checksum tampilan | library hash | Checksum bukan pengganti AEAD; format recovery final ditinjau |
| Key wrapping envelope | AEAD + AAD + signatures | komposisi API libsodium | Detail di bawah; belum ADR final |

Tidak ada algoritma atau konstruksi baru yang dirancang di sini. Parameter final (mis. Argon2id memory/iterations, ukuran nonce/salt, format encoding recovery) harus ditetapkan dalam ADR setelah benchmark pada perangkat target dan review independen.

## 5. Format envelope dan aturan AAD (desain konseptual)

Semua objek terenkripsi (konten, attachment, backup, key envelope) memakai amplop berversi. Field konseptual minimum:

| Field | Isi | Terlihat server? | Catatan |
|---|---|---|---|
| `envelopeVersion` | integer, mulai 1 | Ya | Client menolak versi tak dikenal; forward compatibility melalui versi baru |
| `suite` | ID suite algoritma (mis. `xchacha20poly1305-v1`) | Ya | Bukan negosiasi bebas oleh server; whitelist per versi aplikasi |
| `objectType` | content/attachment/backup/key-envelope/recovery | Ya | Mencegah cross-type confusion |
| `resourceId` | ID resource (document/workspace/file/conversation/backup) | Ya (atau pseudonim) | Ikat ke AAD |
| `keyId` | ID content key/versi kunci | Ya | Untuk rotasi dan key association |
| `version` | Versi konten/objek | Ya | Mencegah rollback/substitusi |
| `recipientKeyId`/`senderKeyId` | Untuk key envelope | Ya | Ditandatangani/diverifikasi terhadap key directory |
| `nonce` | 24 byte random (XChaCha20) | Ya | Unik per key; jangan dipakai ulang |
| `ciphertext` + `tag` | Output AEAD | Ya | Authenticated; tidak ada partial plaintext |
| `aad` / context | Tidak dikirim terpisah; dihitung dari field kanonis | Ya (field ikut terkirim) | Serialisasi kanonis harus didokumentasikan dan diuji |

Aturan:

- **AAD** = serialisasi kanonis field konteks yang disepakati (versi envelope, suite, objectType, account/workspace/resource ID, keyId, version, sender/recipient key ID, dan untuk backup: backupId/account/retention context). Perubahan satu field harus menggagalkan dekripsi.
- **Nonce:** 192-bit acak dari CSPRNG untuk setiap enkripsi dengan key yang sama. Untuk key envelope, nonce juga acak; tidak ada reuse. Jika kelak memakai AES-GCM, nonce handling harus dirancang terpisah (tidak dibahas sebagai default).
- **Key separation:** key material diturunkan dengan label domain eksplisit (`content`, `wrap`, `enrollment`, `backup`, `recovery`, `signing`) dan tidak pernah dipakai lintas domain. Kunci wrapping perangkat berbeda dari content key.
- **Failure-safe:** dekripsi memverifikasi tag + AAD + versi + suite sebelum plaintext dianggap sah; hasil plaintext hanya ditulis setelah verifikasi; jika gagal, data lama dipertahankan dan error dilaporkan; tidak ada fallback ke suite lebih lemah; tidak menandai Synced.
- **Algorithm agility:** suite baru = nilai `suite` baru + migration/dual-read terkontrol; client lama menolak data baru dengan pesan jelas (bukan silent corruption); tidak ada downgrade otomatis; suite ID tidak ditentukan server.
- **Key wrapping:** envelope berisi wrapped key dienkripsi dengan kunci hasil key agreement (X25519 ephemeral/static) + KDF berlabel + AEAD dengan AAD; untuk enrollment, envelope ditandatangani/diotorisasi oleh account identity key dan terikat pada device public key penerima. Verifikasi signature dan status perangkat sebelum unwrap.
- **Forward compatibility:** field tambahan diabaikan hanya jika versi envelope mengizinkannya dan authenticated (AAD/format); tidak ada ekstensi yang mengubah arti field lama tanpa versi baru.
- **Storage format:** konten lokal dan ciphertext cloud memakai envelope yang sama; key envelope disimpan terpisah dari ciphertext. Detail wire JSON/binary dan canonicalization ditetapkan di ADR final.

## 6. Kesesuaian dengan arsitektur yang disetujui

- **Modular Monolith:** `CryptoProvider` adalah modul internal di `packages`/`apps/web` (diputuskan di Stage 03B); tidak ada pemanggilan library langsung dari komponen UI/domain. API hanya menerima envelope, metadata minimum, dan public key/device certificate.
- **Service Abstraction/Adapter:** library crypto di belakang adapter; provider storage/AI/OAuth tetap adapter terpisah; envelope versioning memudahkan algorithm agility tanpa mengubah domain model.
- **Local-first:** enkripsi/dekripsi hanya di client; server tidak menjadi jalur dekripsi; offline editing tetap dapat memakai kunci lokal yang sudah diunlock.

## 7. Hal yang belum diverifikasi / batas

- Belum ada dependency kriptografi yang ditambahkan; `pnpm-lock.yaml` tidak memuat libsodium atau noble (diverifikasi Stage 03A).
- Belum ada benchmark Argon2id/ukuran bundle pada perangkat target, belum ada uji browser matrix/PWA, belum ada audit supply-chain artifact.
- Audit library yang dikutip tidak otomatis mengaudit protokol/envelope/integrasi kita; independen review desain dan implementasi wajib.
- Status Stage 03A: **Design Ready for Independent Review**; bukan E2EE Verified atau Implementation Accepted.
