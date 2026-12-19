# Key Lifecycle Design — Stage 03A (E2EE Design and Security Readiness)

**Status:** Design Ready for Independent Review — documentation/design only. Encryption/key management is NOT implemented and NOT verified. Desain ini draft untuk ditinjau independen dan difinalisasi sebagai ADR; tidak ada klaim E2EE tersedia.
**Date:** 2026-12-19
**Base commit:** `0bdff5b0dbeb9d289f879d8e9defe259d6049f53`
**Related:** `THREAT_MODEL.md` (T-03, T-05, T-15, T-22, T-31, T-32, T-35), `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md`, `METADATA_INVENTORY.md`, ADR-0002, PRD §14/§25, Technical Architecture §14/§15.8, Security Test Plan SEC-04..SEC-09/SEC-18/19.

## 1. Tujuan dan prinsip

Key lifecycle harus memenuhi seluruh cakupan MVP: Notepad, Code Editor, workspace documents/files/attachments, saved AI conversations/prompts/context/outputs, collaboration content/comments/discussions, backups, dan version history. Prinsip:

- **Tidak ada master key atau recovery backdoor** yang dapat digunakan Owner/Admin/server.
- **Server hanya menerima public key, device certificate, encrypted key envelopes, dan ciphertext**; tidak pernah private key, plaintext content key, recovery material, atau plaintext konten pada jalur normal.
- **Private key dan recovery material hanya di perangkat berwenang.**
- **Key separation:** signing, key agreement, content encryption, wrapping, backup, recovery, dan enrollment memakai kunci/domain berbeda.
- **Revocation bersifat ke depan (future-facing):** akses baru diblokir dan kunci untuk konten berikutnya dirotasi; salinan yang sudah diunduh/didekripsi tidak dapat ditarik kembali.
- **Kehilangan seluruh recovery material = data tidak dapat dipulihkan.** Tidak ada pihak (termasuk Owner/Admin) yang dapat memulihkannya. Konsekuensi ini ditampilkan eksplisit saat setup.

## 2. Hierarki dan jenis kunci

| Key ID | Jenis | Pembuatan | Penyimpanan | Fungsi | Rotasi |
|---|---|---|---|---|---|
| K-ACC-ID | Account Identity Keypair (Ed25519) | Perangkat pertama saat akun disiapkan | Private key dibungkus dalam account key bundle di perangkat; public key di server | Menandatangani device certificate, key directory update, enrollment approval, dan perubahan kunci | Rotasi account identity bila kompromi atau saat kebijakan; tandatangani key baru dengan key lama/recovery |
| K-ACC-WRAP | Account Wrapping Keypair (X25519) | Perangkat pertama | Private key dibungkus dalam account key bundle per perangkat/recovery; public key di server | Menerima resource content key envelope (per akun) dan membuka akses lintas perangkat | Rotasi bila kompromi; re-wrap resource key envelopes |
| K-DEV-ENC + K-DEV-SIGN | Device Keypair (X25519 agreement + Ed25519 signing) | Perangkat saat enrollment/aktivasi | Private key dibungkus unlock secret perangkat (Argon2id) dan/atau WebCrypto non-extractable wrapper; public key + device certificate di server | Membungkus account key bundle ke perangkat; menandatangani enrollment request/device events | Rotasi saat revoke/kompromi atau re-enrollment |
| K-RES | Resource Content Key (256-bit random) | Client saat resource dibuat atau rotasi | Disimpan terenkripsi lokal; di server hanya sebagai encrypted key envelope | AEAD untuk konten/attachment/AI conversation/backup resource terkait | Rotasi saat revocation collaborator, device compromise, kebijakan berkala, atau permintaan pengguna |
| K-BACKUP | Backup Key (256-bit random atau envelope key) | Client saat backup | Dibungkus untuk akun/perangkat/recovery; tidak pernah plaintext di server | Enkripsi backup client-side | Rotasi per backup atau kebijakan; backup lama tetap dengan key ID-nya |
| K-REC | Recovery Material (256-bit random, atau passphrase + file terenkripsi) | Client saat setup/rotasi recovery | Hanya di pengguna (ditampilkan sekali, file opsional terenkripsi); salinan terenkripsi untuk recovery disimpan? Tidak — recovery bundle ada di pengguna; envelope recovery publik/terenkripsi memungkinkan restore | Membuka account key bundle untuk enrollment perangkat baru/restore jika perangkat sah tidak tersedia | Rotasi setelah kompromi atau perubahan recovery material; envelope lama di-retire |

Catatan desain:

- **Account key bundle** berisi K-ACC-ID private key dan K-ACC-WRAP private key (dan dapat berisi metadata/key ID), dienkripsi AEAD dengan kunci yang diturunkan dari key agreement perangkat (atau recovery material). Bundle tidak pernah dikirim plaintext.
- **Device private key tidak dapat diekspor** ke server; untuk migrasi perangkat, dilakukan enrollment baru, bukan menyalin private key plaintext. (Transfer lokal terenkripsi antar perangkat milik pengguna dapat dipertimbangkan dengan persetujuan eksplisit dan tetap melalui kanal terenkripsi; default: enrollment.)
- **Unlock secret perangkat** (passphrase/PIN) tidak sama dengan password akun. Jika passphrase lupa, perangkat dapat di-reset dan di-enroll ulang dengan perangkat lain/recovery material; data lokal yang belum tersinkron dapat hilang jika kunci lokal tidak dapat dibuka.

## 3. Alur lifecycle

### 3.1 Setup perangkat pertama (account creation)

1. Client membuat K-ACC-ID, K-ACC-WRAP, dan K-DEV-ENC/SIGN baru dari CSPRNG.
2. Client membuat K-REC acak 256-bit; menampilkan recovery key sekali (format terverifikasi checksum) dan menawarkan unduhan file recovery terenkripsi dengan passphrase (Argon2id) — **opsional, tidak wajib**; pengguna harus mengonfirmasi telah menyimpan.
3. Account key bundle dienkripsi ke K-DEV (wrapping terautentikasi, AAD mengikat account ID, device ID, versi, suite) dan ke K-REC (recovery envelope dengan AAD mengikat account ID dan key ID). Hanya envelope yang dikirim/disimpan di server; envelope recovery dapat disimpan di server sebagai ciphertext agar perangkat baru dapat mengambilnya (server tidak bisa membukanya) atau hanya di file pengguna — keputusan final di ADR/review (default desain: simpan ciphertext recovery envelope di server + file lokal opsional, tanpa plaintext key).
4. Public key K-ACC-ID dipakai menandatangani device certificate untuk K-DEV public key. Client mendaftarkan public key, device ID acak, label perangkat, dan versi suite ke server.
5. Server tidak pernah menerima private key, K-REC plaintext, atau content key plaintext.

### 3.2 Enrollment perangkat baru

1. Perangkat baru membuat K-DEV baru dan menampilkan kode enrollment (QR/one-time code) berisi public key, device ID, nonce, dan expiry; mengirim permintaan enrollment ke server (status pending, terikat akun).
2. **Jalur A — perangkat sah yang ada:** perangkat lama menampilkan approval request; pengguna memverifikasi **Short Authentication String (SAS)** yang dihitung dari kedua public key + nonce (mencegah MITM) atau memindai QR secara langsung. Perangkat lama membungkus account key bundle untuk K-DEV baru (envelope dengan AAD: account ID, recipient device key ID, sender device key ID, versi, suite), menandatangani approval dengan K-ACC-ID, lalu mengunggah envelope + signature.
3. **Jalur B — recovery material:** jika tidak ada perangkat sah, perangkat baru meminta recovery envelope (ciphertext dari server/file pengguna), memasukkan K-REC/passphrase untuk membuka account key bundle, memverifikasi key ID/signature, lalu mendaftarkan K-DEV baru dan membungkus bundle untuk perangkat baru. Server tidak dapat melakukan jalur ini tanpa K-REC.
4. Server memverifikasi signature/device certificate, status akun, expiry, dan rate limit; menyimpan envelope untuk perangkat baru dan menandai perangkat aktif. Server tidak pernah bisa membuka bundle.
5. Perangkat baru menarik key envelope resource yang relevan (dibungkus untuk K-ACC-WRAP) dan mendekripsinya lokal. Untuk resource yang key-nya tidak tersedia, UI menampilkan status jujur.
6. Enrollment gagal/expired/replay ditolak; approval perangkat lama dapat dicabut sebelum selesai; audit event dicatat (tanpa key material).

### 3.3 Device authentication dan binding

- Setiap perangkat memiliki **device certificate** = public key perangkat + device ID + account ID + metadata minimum, ditandatangani K-ACC-ID. Server menyimpan sertifikat; client lain memverifikasi signature sebelum memakai public key perangkat untuk wrapping.
- Perubahan key directory (device ditambah/dicabut, public key berubah) harus ditandatangani K-ACC-ID; client mendeteksi perubahan tak terduga dan meminta konfirmasi pengguna (TOFU + manual verification). Server tidak boleh mengganti key tanpa signature sah.
- Envelope wrapping mengikat `senderDeviceId`, `recipientDeviceId`, `resourceId`, `keyId`, `version`, suite, dan envelope version dalam AAD. Envelope device hanya dapat dibuka oleh private key perangkat yang sesuai.
- Session login (auth server) hanya mengautentikasi akses API; **session tidak memberi akses ke konten** tanpa kunci perangkat/recovery material.

### 3.4 Key wrapping dan encrypted envelopes

- Content key K-RES dibuat acak 256-bit per resource (dokumen, workspace, attachment, percakapan AI, backup resource). Konten dienkripsi dengan K-RES memakai AEAD + AAD (lihat `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md`).
- K-RES dibungkus (envelope) untuk setiap penerima yang berwenang:
  - **Akun pemilik:** envelope K-RES untuk public key K-ACC-WRAP milik akun. Perangkat yang berwenang membuka K-ACC-WRAP (dari bundle) lalu membuka envelope K-RES.
  - **Collaborator:** envelope K-RES untuk public key akun collaborator (setelah invite diterima dan permission diverifikasi server). Collaborator membuka K-ACC-WRAP-nya melalui perangkat berwenang, lalu K-RES.
- Server menyimpan daftar envelope (recipient key ID, key ID, versi, ciphertext) dan tidak dapat membukanya. Envelope untuk collaborator dihapus/di-retire saat revocation; kunci baru K-RES' dibuat untuk konten berikutnya.
- Envelope recovery membungkus account key bundle dengan K-REC (atau passphrase turunan Argon2id); tidak pernah plaintext di server.
- Setiap envelope memiliki versi, suite, AAD, dan signature/otorisasi yang sesuai; client menolak envelope dengan recipient/sender/resource/versi yang tidak cocok.

### 3.5 Lost device dan device revocation

- **Lost device:** pengguna (dari perangkat lain atau dengan recovery material) memilih "Revoke device" di Security Center. Server menandai device revoked, mencabut sesi terkait, menolak enrollment/akses envelope baru dari device ID itu, dan client melakukan rotasi K-RES untuk konten mendatang bila kompromi dicurigai (default untuk lost device: rotasi resource key untuk resource yang dapat dijangkau; setidaknya kunci baru untuk perubahan berikutnya).
- Envelope account bundle untuk perangkat tersebut dihapus/di-retire dari server; perangkat tidak dapat menarik envelope baru. Jika perangkat kembali, harus enrollment ulang.
- **Keterbatasan jujur:** data yang sudah diunduh/didekripsi dan kunci yang sudah dimiliki perangkat yang hilang tidak dapat dihapus jarak jauh. Jika perangkat tidak terkunci, penyerang dapat membaca plaintext lokal yang tersedia. Rotasi tidak membatalkan kunci lama untuk konten yang sudah disalin. UI menyatakan hal ini.
- Jika tidak ada perangkat sah lain dan recovery material hilang, data tidak dapat dipulihkan. Tidak ada jalur admin.

### 3.6 Collaborator revocation dan key rotation

- Owner/Editor yang berwenang mengelola membership (paling tidak Owner untuk revoke). Saat collaborator di-remove/revoke:
  1. Server menolak akses API berikutnya, mencabut sesi collaborator, dan menandai envelope collaborator untuk resource terkait sebagai retired (tidak dikirim lagi).
  2. Client merotasi K-RES → K-RES' untuk resource tersebut (rotasi dimulai oleh perangkat berwenang; server tidak dapat membuat kunci). Konten baru dan perubahan berikutnya memakai K-RES'.
  3. Envelope K-RES' hanya dibungkus untuk akun/perangkat/collaborator yang masih berwenang.
- **Kebijakan historical versions (default draft):** versi lama tetap dienkripsi dengan K-RES lama dan tetap dapat dibaca oleh pihak yang sudah memiliki K-RES lama (termasuk collaborator yang dicabut). Jika pemilik menginginkan pencabutan akses historis, perlu re-encrypt/rotate history secara eksplisit (biaya dan konflik) — bukan jaminan default. UI/PRD mewajibkan pengungkapan bahwa salinan yang sudah diunduh/didekripsi tidak dapat dihapus jarak jauh.
- Rotation periodik atau atas permintaan pengguna (mis. kecurigaan kompromi) memakai alur sama; key ID/versi baru dicatat; history tetap terpetakan ke key ID lama.
- Partial failure: rotasi bersifat draft/commit; envelope baru dipublikasikan sebelum konten baru ditulis; jika gagal, data lama tetap dapat dibaca, status rotation ditampilkan jujur, dan retry idempotent.

### 3.7 Recovery key: generation, export, restore

- **Generation:** K-REC 256-bit dari CSPRNG; ditampilkan satu kali dengan format yang memiliki checksum tampilan (checksum bukan pengganti AEAD); pengguna harus mengonfirmasi penyimpanan; tidak dikirim ke server/email/log.
- **Export:** opsional file recovery terenkripsi (passphrase dipilih pengguna; Argon2id; AEAD; AAD mengikat versi/akun). File berisi ciphertext account key bundle/envelope recovery; tidak ada plaintext key. Pengguna dapat menyimpan offline.
- **Restore:** perangkat baru mengambil recovery envelope (file atau ciphertext server), memasukkan K-REC/passphrase, mendekripsi account key bundle, memverifikasi signature/key ID, lalu enrollment perangkat baru. Restore bisa juga memulihkan backup ciphertext untuk mendapatkan konten/versi.
- **Recovery abuse:** tidak ada reset password/admin bypass yang dapat memulihkan konten tanpa K-REC; rate limit dan audit untuk percobaan recovery; re-auth untuk perubahan recovery; rotasi K-REC setelah kecurigaan kompromi (envelope recovery baru; envelope lama di-retire bila memungkinkan).
- **Kehilangan K-REC + semua perangkat:** data tidak dapat dipulihkan. Backup terenkripsi tetap membutuhkan kunci/recovery material. Konsekuensi ini ditampilkan sebelum setup dan pada Security Center.

### 3.8 Account password reset versus E2EE recovery

- Password akun hanya untuk autentikasi server (login, session). Password tidak dipakai untuk menurunkan kunci konten/recovery pada desain default.
- Reset password (email/link) hanya memulihkan akses akun/API; **tidak** memulihkan akses ke konten E2EE tanpa K-DEV/K-REC. Server tidak dapat memberikan kunci.
- Jika password akun dikompromikan, penyerang tetap memerlukan perangkat berwenang/unlock atau recovery material untuk membaca konten; namun penyerang dapat mencoba enrollment/recovery abuse (dimigasi rate limit/audit/re-auth) dan mengubah metadata/API (lihat threat model).
- Mengganti password tidak merotasi K-ACC/K-RES secara otomatis; pengguna dapat memicu rotasi/recovery rotation dari Security Center.

### 3.9 Device migration

- Alur yang didukung: enroll perangkat baru (SAS/QR atau recovery) → sinkronkan ciphertext & envelope (Stage 04) atau ekspor lokal terenkripsi → verifikasi konten/kunci di perangkat baru → revoke perangkat lama → rotasi resource key bila perlu.
- Menyalin database/private key mentah antar perangkat tidak menjadi default; jika disediakan ekspor terenkripsi, file harus dilindungi passphrase kuat dan tidak diunggah plaintext ke cloud.
- Migrasi gagal tidak boleh menghapus data sumber; data lokal dipertahankan sampai verifikasi selesai.

### 3.10 Key destruction dan retention

- **Lokal:** logout/account switch menghapus sesi, mengunci key store, dan—jika pengguna memilih hapus data lokal—menghapus key lokal dan data terenkripsi; hapus recovery snapshot; revoke sesi.
- **Server:** envelope/key directory dihapus/di-retire sesuai retensi (mis. envelope perangkat revoked segera/tombstone; envelope resource saat resource dihapus mengikuti kebijakan backup/retensi); metadata minimum dipertahankan sesuai kebijakan yang didokumentasikan.
- **Backup:** backup ciphertext memiliki retensi; penghapusan key + backup = crypto-shredding efektif untuk data yang tidak disalin pihak lain, tetapi **tidak** menghapus salinan yang sudah diunduh pengguna/collaborator/provider.
- **Account deletion:** hapus/tombstone ciphertext, envelope, metadata sesuai jadwal; jelaskan backup retention dan bahwa external provider/akun lain tidak otomatis terhapus. Kunci lokal dihapus; recovery material di tangan pengguna tetap menjadi tanggung jawab pengguna.
- Retensi konkret (hari/bulan) ditetapkan di ADR operasional Stage 03B/08 dan dicantumkan di metadata inventory; belum ditetapkan di Stage 03A.

## 4. Bagaimana sistem mencegah Owner/Admin memperoleh akses ke private key atau plaintext

1. **Tidak ada escrow atau recovery backdoor.** Server tidak pernah menerima private key (K-ACC-ID, K-ACC-WRAP, K-DEV), plaintext content key, atau K-REC. Tidak ada endpoint admin untuk dekripsi, ekspor kunci, atau reset E2EE.
2. **Server ciphertext-only.** Konten disimpan sebagai envelope AEAD; content key hanya sebagai encrypted key envelope untuk public key penerima. Admin hanya melihat metadata minimum (lihat `METADATA_INVENTORY.md`).
3. **Recovery hanya oleh pengguna.** Satu-satunya jalur pemulihan tanpa perangkat sah adalah K-REC/file recovery yang dipegang pengguna; server tidak dapat membuka envelope recovery.
4. **Admin plane terpisah.** Admin Dashboard tidak memiliki permission membaca konten privat, private key, content key, K-REC, atau BYOK key. RBAC admin, re-auth, audit log, dan separation of duties (Technical Architecture §16).
5. **Kunci lokal dilindungi unlock secret perangkat** dan tidak pernah dikirim ke server; log/telemetry tidak memuat kunci/plaintext (redaksi diperluas).
6. **Audit independen** atas desain dan implementasi, termasuk uji upaya admin/insider untuk memperoleh kunci.

**Batas kepercayaan dan residual risk:** server/insider dengan kendali infrastruktur masih dapat (a) membaca metadata, (b) menghapus/mengubah ciphertext atau metadata (availability/integrity), (c) menyajikan kode client JavaScript yang dimodifikasi untuk mencuri key saat unlock, atau (d) memanipulasi key directory. Mitigasi: CSP/update trust, verified build/code transparency, signature key directory, monitoring, independent review, dan pengungkapan risiko. Tidak boleh mengklaim bahwa Owner/Admin secara absolut mustahil mengakses konten tanpa membuktikan kontrol kriptografis **dan** operasional (PRD §11.4). Stage 03A tidak mengklaim hal tersebut.

## 5. Konsekuensi kehilangan seluruh recovery material (jujur)

- Jika pengguna kehilangan semua perangkat berwenang **dan** semua recovery material (K-REC, file recovery/passphrase, atau kunci backup), maka account key bundle, content key, dan seluruh konten E2EE **tidak dapat dipulihkan oleh siapa pun**, termasuk Owner/Admin. Ini adalah konsekuensi desain tanpa backdoor, bukan cacat yang dapat diperbaiki dengan dukungan pelanggan.
- Multi-device yang aktif dan backup terenkripsi dengan kunci yang dipegang pengguna adalah mitigasi; keduanya tetap memerlukan material kunci.
- Kehilangan sebagian (mis. satu perangkat) dapat dipulihkan dengan perangkat lain atau recovery material, diikuti revoke/rotasi.
- Pengguna harus diberi peringatan eksplisit saat setup, saat mengekspor recovery, dan sebelum menghapus perangkat terakhir; Security Center menampilkan status perangkat/recovery secara truthfully.

## 6. Pemetaan ke konten wajib MVP dan lifecycle requirement

| Konten/requirement | Key/objek | Lifecycle yang berlaku |
|---|---|---|
| Notepad Rich Text/Markdown/Plain Text | K-RES per dokumen (atau per versi sesuai desain final) + envelope akun | Create, edit, version history, backup, delete, restore, rotate, revoke device |
| Code Editor contents | K-RES per dokumen + envelope akun | Sama; language/format metadata tidak plaintext di server |
| Workspace documents/files/attachments | K-RES per dokumen/file/attachment; attachment besar dapat dienkripsi streaming/chunk dengan kunci turunan berlabel | Upload/download ciphertext, backup, delete, rotasi, revoke |
| Saved AI conversations/prompts/context/outputs | K-RES per percakapan/output + envelope akun; consent metadata terpisah | Simpan, history, backup, delete, konsen/rotasi; plaintext AI hanya setelah consent |
| Collaboration content/comments/discussions | K-RES per resource bersama + envelope akun per collaborator berwenang | Invite, role, revocation (rotasi future), history policy, leave/remove |
| Backups dan version history | K-RES/K-BACKUP + envelope akun/recovery; key ID per versi | Backup, restore, verifikasi key association, retensi, delete, rotate |

## 7. Keputusan yang masih terbuka untuk ADR/review

- Apakah envelope recovery ciphertext disimpan di server (default desain) atau hanya file pengguna; bagaimana pengguna mengambilnya tanpa perangkat sah.
- Parameter Argon2id dan kebijakan auto-lock/unlock secret perangkat (passphrase vs WebAuthn/OS credential).
- Format tepat account key bundle, encoding recovery key, dan checksum.
- Kebijakan retensi envelope perangkat/resource revoked dan backup.
- Kebijakan historical versions setelah collaborator revocation (default: history tetap dengan kunci lama + disclosure; opsi re-encrypt history perlu persetujuan/desain tambahan).
- Apakah rotasi K-ACC-ID/WRAP didukung di MVP atau ditunda dengan prosedur kompromi terdokumentasi; minimal rotasi K-RES dan revoke perangkat wajib.
- Dukungan passkey/WebAuthn dan hardware-backed key (jika ada) sebagai peningkatan protection, bukan baseline yang diklaim.

## 8. Status dan bukti

- Stage 03A hanya dokumentasi/analisis. Tidak ada kriptografi, dependency, schema, auth, atau IndexedDB yang diubah; tidak ada secret/plaintext key yang disimpan.
- Belum diimplementasikan/diuji: SEC-04..SEC-09, SEC-18, SEC-19 dan seluruh multi-device/recovery/rotation tests. Status: **Design Ready for Independent Review**; bukan Stage 03 acceptance, bukan E2EE Verified.
