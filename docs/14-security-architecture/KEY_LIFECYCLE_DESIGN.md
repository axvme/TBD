# Key Lifecycle Design — Stage 03A, Revision 1 (E2EE Design and Security Readiness)

**Status:** Design Ready for Independent Review — documentation/design only. Encryption/key management is NOT implemented and NOT verified. Desain ini draft untuk ditinjau independen dan difinalisasi sebagai ADR; tidak ada klaim E2EE tersedia.
**Date:** 2026-12-19
**Revision:** Revision 1 (2026-12-19), base commit `b218e073e032479860989e7e9066c86026312ce2`; menggantikan desain Revision 0 pada base commit `0bdff5b0dbeb9d289f879d8e9defe259d6049f53`.
**Related:** `THREAT_MODEL.md` (T-03, T-05, T-15, T-22, T-31, T-32, T-35, T-41..T-44), `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md`, `METADATA_INVENTORY.md`, ADR-0002, PRD §14/§25, Technical Architecture §14/§15.8, Security Test Plan SEC-04..SEC-09/SEC-18/19.

## 1. Tujuan dan prinsip

Key lifecycle harus memenuhi seluruh cakupan MVP: Notepad, Code Editor, workspace documents/files/attachments, saved AI conversations/prompts/context/outputs, collaboration content/comments/discussions, backups, dan version history. Prinsip:

- **Tidak ada master key atau recovery backdoor** yang dapat digunakan Owner/Admin/server.
- **Root identity key tidak menetap di perangkat kerja.** Setiap perangkat hanya memegang kunci perangkat yang didelegasikan oleh root.
- **Tidak ada shared account wrapping private key versi tunggal.** K-ACC-WRAP adalah epoch key berversi dengan prosedur rotasi dan re-wrap penuh.
- **Server hanya menerima public key, certificate, signed statement, encrypted key envelope, dan ciphertext**; tidak pernah private key, plaintext content key, recovery private material, atau plaintext konten pada jalur normal.
- **Key separation:** root signing, device signing, device agreement, account wrapping, content, backup, recovery wrapping, recovery sealing, dan unlock lokal memakai key object dan domain berbeda.
- **Revocation bersifat ke depan (future-facing):** akses baru diblokir dan kunci untuk konten berikutnya dirotasi; salinan yang sudah diunduh/didekripsi penyerang tidak dapat ditarik kembali.
- **Tidak ada silent data loss:** rotasi/revocation memakai dua fase (draft → commit) dan tidak menghapus kunci/envelope lama sebelum semua perangkat aktif terverifikasi atau pengguna mengonfirmasi secara eksplisit.
- **Kehilangan seluruh recovery material = data tidak dapat dipulihkan.** Tidak ada pihak (termasuk Owner/Admin) yang dapat memulihkannya. Konsekuensi ini ditampilkan eksplisit saat setup.

## 2. Perubahan desain: sebelum (revisi 0) vs sesudah (revisi 1)

| Aspek | Revisi 0 | Revisi 1 | Alasan |
|---|---|---|---|
| Account identity key | `K-ACC-ID` (Ed25519), private key ada di account key bundle di semua perangkat | `K-ACC-ROOT` (Ed25519), private key hanya ada di recovery material (root bundle disegel `K-REC-S`); setelah setup dihapus dari perangkat | Root signing authority tidak boleh otomatis ada di semua perangkat |
| Kunci perangkat | `K-DEV-ENC` + `K-DEV-SIGN`, certificate ditandatangani K-ACC-ID yang ada di perangkat | Sama, tetapi otorisasi lewat **device certificate + delegation certificate** berantai ke K-ACC-ROOT dengan capability terbatas | Pemisahan root/device, delegasi terukur |
| Account wrapping key | `K-ACC-WRAP` tunggal, private key di semua perangkat | `K-ACC-WRAP-<epoch>` berversi; private key diberikan per perangkat lewat `device-key grant` (tipe 5); rotasi penuh + re-wrap | Kompromi satu perangkat tidak permanen; rotasi memungkinkan |
| Resource key envelope | K-RES dibungkus ke `K-ACC-WRAP` saja | K-RES dibungkus ke `K-ACC-WRAP-<epoch>` **dan** ke `K-REC-PUB` (recovery wrapping public key) | Recovery tetap mungkin walau semua perangkat hilang dan epoch sudah berputar |
| Wrapping | `X25519 + KDF + AEAD dengan AAD` dalam satu kalimat; `crypto_box_*` disebut | Konstruksi byte-level: X25519 (`crypto_scalarmult`) → HKDF-SHA-256 → XChaCha20-Poly1305 + AAD; signature Ed25519 terpisah; `crypto_box`/sealed box dilarang | `crypto_box` tidak menerima AAD |
| Lost vs compromised device | Satu paragraf; rotasi K-RES "bila dicurigai" | Dua prosedur terpisah: lost (revoke + rotasi epoch wrap + re-wrap; K-RES baru untuk konten mendatang) dan compromised (revoke + rotasi epoch wrap + rotasi semua K-RES + re-enkripsi konten aktif + rotasi recovery/root bila terekspos) | Dampak kunci yang bocor berbeda dari perangkat yang hilang |
| Root key compromise | Tidak ada prosedur | Root rotation + verifikasi fingerprint out-of-band + rotasi key lain + batas kejujuran | Root adalah trust anchor |
| Key directory | "server tidak boleh mengganti key tanpa signature" | Signed statement chain (`device-cert`, `revocation`, `wrap-rotation`, `root-rotation`, `recovery-rotation`, `account-genesis`), sequence/hash chain, pinned root fingerprint, TOFU, SAS, out-of-band, deteksi rollback; split-view diakui; key transparency = rencana | Server jahat tidak boleh bisa menyisipkan key palsu tanpa terdeteksi |

## 3. Hierarki kunci dan kewenangan

| Key ID | Jenis | Pembuatan | Penyimpanan private key | Fungsi yang boleh | Fungsi yang dilarang | Rotasi/hapus |
|---|---|---|---|---|---|---|
| **K-ACC-ROOT** | Ed25519 signing keypair (trust anchor) | Perangkat 1 saat setup | Hanya di recovery bundle (disegel `K-REC-S`, ciphertext; disimpan opsional di server dan/atau file offline pengguna) dan di memori saat setup/recovery/root rotation; **dihapus dari perangkat 1 setelah setup** | Menandatangani `account-genesis`, `device-cert` perangkat pertama/root-path, `wrap-rotation`, `root-rotation`, `recovery-rotation`, `revocation` | Tidak membungkus/mendekripsi content key; tidak disimpan di perangkat kerja; tidak dipakai untuk AEAD | Root rotation (dengan K-REC baru); root pubkey terpublikasi di directory |
| **K-DEV-SIGN** | Ed25519 signing keypair | Perangkat saat enrollment/aktivasi | Lokal, dibungkus unlock key perangkat (Argon2id; opsi WebCrypto non-extractable wrapper) | Menandatangani envelope pengirim (tipe 4/5), `device-cert` baru (bila punya `device.enroll`), `revocation` (bila `device.revoke`), `wrap-rotation` (bila `key.rotate`) | Tidak menandatangani root rotation/recovery rotation; tidak menyamar sebagai root atau perangkat lain | Re-enrollment perangkat; dicabut oleh revocation |
| **K-DEV-ENC** | X25519 agreement keypair | Perangkat saat enrollment/aktivasi | Lokal, dibungkus unlock key perangkat | Menerima `device-key grant` (tipe 5: epoch K-ACC-WRAP private key) dan envelope yang ditujukan ke perangkat | Tidak untuk signing; tidak untuk enkripsi konten langsung | Re-enrollment; dicabut |
| **K-ACC-WRAP-<epoch>** | X25519 agreement keypair (account wrapping epoch) | Perangkat berwenang (`key.rotate`/setup/recovery) | Private key dibungkus per perangkat via tipe 5 (K-DEV-ENC) dan disimpan lokal terenkripsi; publik di directory | Menerima/unwrap envelope K-RES/K-BACKUP milik akun (tipe 4, `recipientKeyId = K-ACC-WRAP-PUB:<epoch>`) | Tidak signing; tidak enkripsi konten; tidak dipakai lintas akun | Wrap rotation (epoch+1); epoch lama di-retire setelah semua envelope aktif di-re-wrap & perangkat aktif terverifikasi |
| **K-REC-X** | X25519 keypair (recovery wrapping) | Perangkat 1 saat setup; rotasi recovery di recovery console | Hanya di recovery material pengguna (ditampilkan sekali sebagai recovery key; opsional file terenkripsi passphrase); **tidak disimpan di server plaintext dan tidak menetap di perangkat** | Menerima/unwrap envelope K-RES/K-BACKUP milik akun (`recipientKeyId = K-REC-PUB`) | Tidak signing; tidak enkripsi konten langsung | Recovery rotation; K-REC-PUB di directory |
| **K-REC-S** | 256-bit symmetric sealing key | Perangkat 1 saat setup | Hanya di recovery material pengguna | Menyegel root bundle (tipe 6) yang berisi K-ACC-ROOT private key + metadata | Tidak untuk enkripsi konten; tidak pernah dikirim ke server | Recovery rotation |
| **K-RES** | 256-bit random content key | Client saat resource dibuat/rotasi | Lokal, dibungkus unlock key; di server hanya sebagai ciphertext envelope | AEAD konten/attachment/AI history resource | Tidak untuk wrapping kunci; tidak lintas resource | Resource content key rotation |
| **K-BACKUP** | 256-bit random backup key | Client saat backup | Seperti K-RES, dengan key ID per backup | AEAD backup | Tidak untuk konten langsung | Per backup/kebijakan |
| **K-UNLOCK** | Turunan Argon2id passphrase/PIN perangkat | Perangkat saat aktivasi | Tidak disimpan; diturunkan saat unlock | Membuka local key store (membungkus K-DEV-SIGN/K-DEV-ENC/K-ACC-WRAP dst.) | Tidak dikirim ke server | Ganti unlock secret = re-seal lokal; lupa unlock → reset + enrollment ulang |

**Account wrapper dan root tidak pernah dalam satu objek:** `device-key grant` (tipe 5) hanya mengangkut K-ACC-WRAP-<epoch> private key (32 byte) yang dibungkus ke K-DEV-ENC. K-ACC-ROOT tidak pernah ada di grant, envelope resource, atau memory perangkat setelah setup/recovery.

**Batasan kewenangan (ringkas):**

- Memiliki K-DEV-ENC + K-ACC-WRAP-<epoch> private key = dapat membuka resource key yang envelope-nya ditujukan ke epoch tersebut (read access ke konten yang kuncinya sudah diterima). Ini adalah konsekuensi wajar perangkat sah yang dapat mendekripsi konten; rotasi setelah kompromi membatasi akses ke konten/kunci baru.
- Memiliki K-DEV-SIGN tanpa `device.enroll` tidak dapat menambah perangkat; tanpa `device.revoke` tidak dapat mencabut perangkat lain; tanpa `key.rotate` tidak dapat merotasi epoch.
- Server tidak memegang kunci privat apa pun; server hanya memverifikasi signature/chain/otorisasi API.

## 4. Root identity key: pembuatan, penyimpanan, penggunaan

1. **Setup (perangkat 1):** client membuat `K-ACC-ROOT`, `K-ACC-WRAP-1`, `K-REC-X`, `K-REC-S`, `K-DEV-SIGN-1`, `K-DEV-ENC-1` dari CSPRNG.
2. Client membuat `account-genesis` (berisi accountId, rootPub, recoveryPub, suite/versi, `directorySeq = 1`) dan `device-cert` perangkat 1 (capability: `device.enroll`, `device.revoke`, `key.rotate`, `delegationDepth = 2`) dengan signature K-ACC-ROOT.
3. Client membuat **root bundle**: plaintext = K-ACC-ROOT private key (32 byte seed) + metadata (accountId, keyId, versi). Disegel dengan key turunan `K-REC-S` (HKDF-SHA-256 + XChaCha20-Poly1305, envelope tipe 6, AAD = header). Ciphertext root bundle boleh disimpan di server (server tidak dapat membukanya) dan/atau diunduh sebagai file.
4. Client membuat **recovery material**: recovery key (berisi `K-REC-X` private key + `K-REC-S`, ditampilkan sekali dengan checksum tampilan) dan opsional **recovery file** terenkripsi passphrase (envelope tipe 7; berisi recovery material yang sama). Pengguna wajib mengonfirmasi penyimpanan.
5. Client menampilkan **root fingerprint** (`BLAKE2b-256("TBD-ROOT-FP-v1" || rootPub || accountId)`) sebagai deretan grup angka/hex untuk dicatat/dibandingkan out-of-band; client menyimpan fingerprint ini sebagai pin lokal.
6. Root private key dan K-REC private material **dihapus dari storage perangkat** setelah setup (`memzero` best-effort + hapus record); perangkat 1 kini hanya memegang K-DEV-* dan K-ACC-WRAP-1 private key. Tidak ada salinan K-ACC-ROOT di perangkat mana pun.

**Penggunaan K-ACC-ROOT hanya saat:** setup, recovery/enrollment Path B, root rotation, recovery rotation. Semua membutuhkan recovery material (K-REC-S untuk membuka root bundle; K-REC-X untuk membuka resource).

## 5. Device keys dan delegation

### 5.1 Device certificate dan capability

`device-cert` (statement tipe 8) mengikat:

- `accountId`, `deviceId` (UUID acak), `deviceSignPub` (Ed25519), `deviceEncPub` (X25519);
- `capabilities`: subset dari `device.enroll`, `device.revoke`, `key.rotate`;
- `delegationDepth`: sisa kedalaman delegasi (root menetapkan maksimum 2; device dapat menerbitkan cert dengan depth = depth_issuer − 1, hanya jika depth_issuer ≥ 1 dan memiliki `device.enroll`);
- `issuedAt` (unix detik UTC), `directorySeq`, `issuerKeyId`, `issuerKind` (`root`/`device`), signature issuer.

Verifikasi oleh client: signature issuer valid → issuer adalah root yang dipin **atau** device-cert valid dengan `device.enroll` dan depth ≥ 1 → tidak ada loop/duplikat/sequence tidak sah → cert belum revoked. Cert tanpa chain valid tidak pernah dipakai untuk wrapping atau verifikasi envelope.

**Default capability:** perangkat yang di-enroll lewat Path A mendapat `device.enroll` + `device.revoke` + `key.rotate` sesuai persetujuan pengguna saat enrollment (UI menampilkan capability yang diberikan). Perangkat dapat diberi subset (mis. read-only device tanpa `device.revoke`/`key.rotate`). `delegationDepth` default perangkat = 1 (boleh menambah perangkat, tetapi perangkat baru tidak otomatis boleh mendelegasikan lagi kecuali pengguna memilih depth 2).

### 5.2 Enrollment perangkat baru — Path A (ada perangkat sah)

1. Perangkat baru membuat `K-DEV-SIGN-B` dan `K-DEV-ENC-B`, deviceId acak, request enrollment `{deviceId, deviceSignPub, deviceEncPub, nonceB, expiry, accountId}`; mengirim ke server (pending) dan menampilkan QR/kode berisi data request + `fingerprint(root)`.
2. **Verifikasi kanal:** perangkat A menampilkan **SAS** = digit dari `BLAKE2b("TBD-SAS-v1" || rootFingerprint || deviceAPubBundle || deviceBPubBundle || nonceA || nonceB)` (mis. 10 digit; 33 bit) dan **root fingerprint**. Pengguna membandingkan SAS + root fingerprint di kedua layar (atau memindai QR langsung). SAS cocok → tidak ada MITM pada pertukaran request. Pengguna juga memeriksa bahwa `deviceId`/label yang tampil adalah perangkat baru yang benar.
3. Perangkat A (harus memiliki capability `device.enroll`) menandatangani `device-cert` untuk perangkat B dengan `K-DEV-SIGN-A` (chain ke root; depth turun satu) dan capability yang dipilih pengguna; mengunggah statement ke directory (signed).
4. Perangkat A membuat `device-key grant` (envelope tipe 5) untuk **setiap epoch K-ACC-WRAP yang masih aktif** (normalnya hanya epoch terbaru): plaintext = private key 32 byte epoch; recipient = `K-DEV-ENC-B`; `recipientKeyId = K-DEV-ENC-B key ID`; `epoch`; `keyVersion`; signature `K-DEV-SIGN-A`; AAD = header. Envelope K-RES/K-BACKUP (tipe 4) tidak ditujukan ke `K-DEV-ENC-B`; envelope resource tetap ditujukan ke K-ACC-WRAP-<epoch> dan K-REC-PUB. Perangkat B membuka grant → memperoleh K-ACC-WRAP private key → membuka envelope K-RES dari server.
5. Server menyimpan statement + envelope; tidak dapat membuka grant. Perangkat B memverifikasi signature/chain/directory, membuka grant, lalu menarik envelope K-RES/K-BACKUP.
6. Semua perangkat aktif lain melihat statement `device-cert` baru di directory; UI menampilkan notifikasi "perangkat baru ditambahkan" dengan deviceId/label/fingerprint dan capability. Enrollment pending/expired/replayed ditolak; approval perangkat lama dapat dibatalkan sebelum selesai; audit event tanpa key material.

### 5.3 Enrollment perangkat baru — Path B (recovery material, tanpa perangkat sah)

1. Perangkat baru membuat K-DEV baru; pengguna memasukkan recovery material (recovery key atau recovery file + passphrase) **di perangkat baru**, tidak pernah dikirim ke server.
2. Client mendekripsi root bundle (tipe 6 dengan K-REC-S atau tipe 7 dengan passphrase) dari file lokal/server → memperoleh `K-ACC-ROOT` private key di memori; memverifikasi rootPub cocok dengan root fingerprint yang dimasukkan/dipindai pengguna (dari catatan/out-of-band). Ketidakcocokan → tolak.
3. Client menggunakan `K-REC-X` private key untuk membuka envelope K-RES/K-BACKUP yang ditujukan ke `K-REC-PUB` (tipe 4, `epoch = 0`, `recipientKeyId = K-REC-PUB`).
4. Client membuat epoch wrapping baru `K-ACC-WRAP-<epoch+1>` (epoch lama tidak dapat dipakai karena private key-nya tidak ada di perangkat baru); `K-ACC-ROOT` menandatangani `wrap-rotation`, `device-cert` perangkat baru (root path), dan statement lain yang diperlukan; root juga dapat menandatangani `revocation` untuk perangkat lama yang hilang.
5. Perangkat baru me-re-wrap seluruh K-RES/K-BACKUP aktif ke `K-ACC-WRAP-PUB` epoch baru **dan** ke `K-REC-PUB`; membuat grant epoch baru untuk perangkat aktif lain yang akan disinkronkan kemudian (mereka membuka grant setelah verifikasi chain); epoch lama ditandai retired untuk envelope baru (konten lama tetap dapat dibaca perangkat lain dari K-RES yang sudah dimiliki atau dari re-wrap baru).
6. Root private key dihapus dari memori/perangkat (`memzero` + hapus variabel); server hanya menerima statement + envelope bertanda tangan. Server tidak dapat melakukan Path B tanpa recovery material.

### 5.4 Revocation statement dan batas delegasi

- `revocation` menyebut `deviceId`, hash serifikat, alasan, `directorySeq`, dan ditandatangani K-ACC-ROOT atau perangkat dengan capability `device.revoke`.
- Semua perangkat menolak certificate yang memiliki revocation valid dengan sequence lebih baru; konflik (mis. dua revocation berbeda pada sequence sama, atau statement bersaing) → client menolak memakai perangkat yang disengketakan sampai ada statement root-signed atau pengguna menyelesaikan lewat recovery.
- Perangkat dengan `device.revoke` dapat mencabut perangkat lain (termasuk yang compromised); penyalahgunaan revocation oleh perangkat compromised dimitigasi oleh root-signed supersede, notifikasi semua perangkat, dan recovery rotation. Ini residual risk yang diungkap (T-41).

## 6. Wrapping resource key dan distribusi kunci

- `K-RES`/`K-BACKUP` dibuat acak 256-bit per resource/backup. Konten dienkripsi dengan AEAD + AAD header (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §6, §8).
- Setiap resource/backup memiliki **dua envelope tipe 4** per akun penerima:
  1. `recipientKeyId = K-ACC-WRAP-PUB:<epoch>` (akun pemilik; epoch aktif), `epoch = active epoch`, `keyVersion` = versi kunci resource; dan
  2. `recipientKeyId = K-REC-PUB` (recovery wrapping public key), `epoch = 0`.
- Envelope tipe 4 dibuat oleh perangkat yang membuat/memegang K-RES; pengirim menandatangani dengan K-DEV-SIGN (chain valid) atau K-ACC-ROOT (jalur recovery). `shared = crypto_scalarmult(eph_sk, recipient_pk)`. `senderKeyId` = device key ID atau `K-ACC-ROOT`; `keyId = K-RES:<uuid>`; `keyVersion` = versi resource key; `resourceId` = ID resource; `accountId` = akun pemilik resource. Lihat `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §6 untuk langkah lengkap.
- **Collaborator (Stage 05):** envelope K-RES tambahan ditujukan ke `K-ACC-WRAP-PUB:<epoch>` milik akun collaborator (dibaca dari directory collaborator yang ditandatangani chain-nya sendiri); `senderKeyId` = perangkat Owner yang berwenang. Akun collaborator tidak dapat membuka envelope yang ditujukan ke akun lain.
- Server menyimpan envelope beserta metadata routing (`recipientKeyId`, `keyId`, `epoch`, `keyVersion`, `resourceId`); isi envelope ciphertext + signature. Server tidak dapat membuka, memalsukan, atau membuat envelope atas nama perangkat (signature diperlukan).

## 7. Rotasi account wrapping key (`K-ACC-WRAP-<epoch>`)

**Trigger:** perangkat hilang/dicabut, perangkat compromised, kecurigaan kompromi, rotasi kebijakan, atau flow recovery Path B. **Pelaku:** perangkat aktif dengan capability `key.rotate` (atau root via recovery). **Catatan:** rotasi epoch wrap hanya mengubah kunci pembungkus K-RES; isi konten tidak otomatis berubah. Rotasi K-RES adalah prosedur terpisah (§8, §9).

**Dua fase: DRAFT → COMMIT.** Epoch lama tetap sah sampai COMMIT; kegagalan di tengah tidak menghilangkan akses.

### Fase 1 — Draft

1. Pelaku memverifikasi directory: root fingerprint pin, statement chain valid, daftar perangkat aktif (= semua perangkat non-revoked), dan tidak ada pending rotation/konflik.
2. Pelaku membuat epoch `E' = E + 1` dan keypair X25519 baru `K-ACC-WRAP-E'`. Private key 32 byte disimpan sementara terenkripsi di memori/key store.
3. Pelaku menandatangani `wrap-rotation` {accountId, oldEpoch E, newEpoch E', oldPub, newPub, reason, directorySeq, issuerKeyId} dengan K-DEV-SIGN (capability `key.rotate`) atau K-ROOT.
4. Server menerima statement sebagai **pending** (belum berlaku) dan menyimpan public key baru; client lain tidak menganggap epoch E' aktif sampai COMMIT.
5. **Re-wrap seluruh resource key aktif:** pelaku mengiterasi semua K-RES/K-BACKUP yang dapat diakses dan masih harus tersedia (semua resource aktif milik akun, semua versi yang masih dapat diakses, backup yang masih dalam retensi), membuat envelope tipe 4 baru ditujukan ke `K-ACC-WRAP-PUB:E'` (signed, AAD dengan `epoch = E'`). Envelope K-REC-PUB tidak berubah dan tetap ada. Pelaku mengunggah envelope baru (staging, `epoch = E'`).
6. **Distribusi private key epoch baru:** untuk setiap perangkat aktif P, pelaku membuat `device-key grant` (tipe 5) yang membungkus `K-ACC-WRAP-E'` private key ke `K-DEV-ENC` perangkat P, dengan AAD `{accountId, recipientKeyId = K-DEV-ENC-P, epoch = E', keyId = "K-ACC-WRAP:E'", keyVersion = E'}` dan signature K-DEV-SIGN pelaku. Grant diunggah untuk P. (Untuk pelaku sendiri, key disimpan lokal.)
7. Pelaku menandai request rotasi masih draft; UI menampilkan status "rotasi menunggu konfirmasi perangkat".

### Fase 2 — Commit (setelah verifikasi)

8. Setiap perangkat aktif P menarik grant, memverifikasi chain pelaku (harus masih valid + capability `key.rotate` + epoch sesuai `wrap-rotation`), membuka grant, dan melakukan **smoke test**: buka satu envelope K-RES terbaru yang ditujukan ke epoch E' dan berhasil dekripsi. P mengirim acknowledgment bertanda tangan (`K-DEV-SIGN-P`) yang berisi `{accountId, epoch E', result, resourceId sampel, directorySeq}` (tanpa key material).
9. Pelaku/directory menunggu acknowledgment dari **semua** perangkat aktif. Perangkat offline tetap dalam status "sync pending"; rotasi dapat tetap di-commit setelah kebijakan batas waktu yang dikonfirmasi pengguna (mis. pengguna memilih "lanjutkan; perangkat offline harus sinkron sebelum dapat membaca konten baru" dengan peringatan eksplisit), atau ditunda sampai perangkat tersebut online. Selama pending, perangkat yang belum sinkron tetap dapat membaca konten lama (K-RES dan envelope epoch lama masih ada di perangkat/server).
10. **Verifikasi kelengkapan sebelum retire epoch lama:** (a) tidak ada resource/backup aktif tanpa envelope valid di epoch E' (enumerasi key store lokal + daftar envelope server); (b) semua perangkat aktif punya grant E'; (c) root fingerprint/chain valid. Gagal salah satu → tetap DRAFT, error ditampilkan, retry idempotent; tidak ada penghapusan.
11. **Commit:** pelaku menandatangani statement `wrap-rotation` final (atau menandai commit dengan signature `key.rotate` pada record rotasi); server menandai epoch E' aktif dan epoch E **retired** untuk envelope baru. Envelope E' menjadi sumber resmi; envelope lama epoch E dihapus/di-retire dari server **setelah** commit dan setelah masa tenggang yang memungkinkan perangkat sync (retensi envelope lama TBD di ADR operasional; minimal sampai semua ack diterima).
12. Perangkat yang belum menerima grant E' akan gagal membuka envelope baru (epoch E' belum diakui) dan menampilkan status "perangkat perlu sinkron"; ini error yang terlihat, bukan data hilang. Envelope lama tidak dihapus di perangkat sampai sinkron selesai; key store menyimpan key ID per kunci.
13. Audit event dicatat tanpa key material; UI menampilkan epoch aktif, epoch retired, dan daftar perangkat pending.

### Jaminan dan batas rotasi wrap key

- Private key epoch lama **tidak** membuka envelope epoch baru (X25519 public key baru, bukan turunan dari yang lama). Perangkat compromised yang hanya memiliki epoch lama tidak dapat membuka K-RES envelope baru.
- Namun perangkat compromised/penyerang yang pernah memiliki private key epoch E **dapat membuka setiap envelope epoch E yang pernah ada atau masih tersisa**, termasuk resource yang belum pernah diunduhnya. Karena itu:
  - Untuk **perangkat hilang (tidak compromised)**: rotasi wrap epoch + re-wrap/retire aman sebagai mitigasi utama; envelope lama dihapus setelah commit; perangkat hilang tidak memperoleh envelope baru.
  - Untuk **perangkat compromised**: rotasi wrap epoch **wajib diikuti** rotasi semua K-RES + re-enkripsi konten (§9.2), karena envelope epoch lama untuk K-RES lama dapat dibuka dengan wrap key lama. Jika konten tidak di-re-enkripsi, penyerang yang menyimpan wrap key lama dan ciphertext lama tetap dapat membacanya.
- Konten yang sudah didekripsi/diunduh penyerang sebelum rotasi tidak dapat ditarik kembali. UI menyatakan hal ini.

## 8. Perbedaan lima operasi revocation/rotation

| Operasi | Yang berubah | Yang tidak berubah | Pelaku | Efek ke depan | Efek ke data lama | Bukti/tes |
|---|---|---|---|---|---|---|
| **Device revocation** | Status perangkat di server + statement `revocation` di directory; sesi perangkat dicabut; grant/envelope perangkat itu dihapus/di-retire | K-ACC-ROOT, K-ACC-WRAP-<epoch>, K-RES tidak otomatis berubah | Root, atau perangkat dengan `device.revoke` | Perangkat tidak dapat enroll/akses API/envelope baru; perangkat revoked ditolak saat sync | Jika perangkat sempat memegang kunci, kunci itu tetap ada di perangkat sampai rotasi terkait dilakukan | SEC-05; revocation/access tests |
| **Account identity (root) key rotation** | `K-ACC-ROOT` diganti `K-ACC-ROOT'`; root bundle baru (K-REC-S/baru); semua akses perangkat diverifikasi ulang; fingerprint diganti dengan konfirmasi out-of-band | Konten fisik tidak berubah; K-RES lama dapat dipertahankan bila wrap key belum terekspos | Recovery console (K-REC-S + root lama) | Statement baru ditandatangani root baru; root lama ditolak client setelah konfirmasi fingerprint | Perangkat yang tidak melakukan re-verifikasi out-of-band tidak menerima perubahan root | SEC-04/07 + root-rotation tests; threat T-05/T-41 |
| **Account wrapping key rotation** | `K-ACC-WRAP-<E>` → `<E+1>`; re-wrap semua envelope K-RES/K-BACKUP ke epoch baru; grant epoch baru ke semua perangkat aktif; epoch lama retired | Konten dan K-RES sendiri bisa tetap sama (bila hanya lost device); K-REC-PUB envelopes tetap | Perangkat dengan `key.rotate` atau root via recovery | Envelope baru hanya dapat dibuka epoch baru; epoch lama tidak dipakai untuk envelope baru | Envelope lama retired; jika K-RES tidak dirotasi, pemegang wrap key lama + envelope lama dapat membaca konten lama (lihat §9) | SEC-05/06 + epoch rotation tests |
| **Resource content key rotation** | `K-RES` → `K-RES'` per resource; konten baru/di-re-encrypt memakai K-RES'; envelope baru ke wrap epoch aktif + K-REC-PUB; envelope K-RES lama retired | K-ACC-ROOT dan (kecuali dipicu bersamaan) K-ACC-WRAP epoch | Perangkat berwenang yang memiliki resource (owner/editor) | Konten baru memakai K-RES' | Konten lama tetap dengan K-RES lama kecuali di-re-enkripsi (wajib pada jalur compromised; kebijakan history di §10) | SEC-03/06; wrong-key/rotation/history tests |
| **Collaborator revocation** | Membership server dicabut; sesi/envelope collaborator ditolak; Owner merotasi K-RES resource bersama → K-RES'; envelope baru hanya untuk akun collaborator yang tersisa | Kunci akun Owner/collaborator lain tidak berubah | Owner (atau role berwenang) + perangkatnya | Collaborator tidak dapat fetch envelope baru atau menulis ulang | Versi lama tetap dengan K-RES lama; collaborator yang sudah mengunduh/mendekripsi salinan lama tetap memilikinya (diungkap); re-enkripsi history opsional/eksplisit | SEC-18/19; revoke/history tests |

## 9. Lost device vs compromised device

Klasifikasi ditentukan pengguna dengan panduan UI; bila ada bukti perangkat tidak terkunci, dikuasai pihak lain, atau malware/ekstensi mencurigakan → **compromised**. Bila sekadar hilang dan perangkat terkunci dengan unlock secret kuat → **lost**. Bila ragu, pilih compromised.

### 9.1 Lost device (tidak ada bukti ekstraksi kunci)

1. **Revoke device** dari perangkat sah lain (atau recovery): statement `revocation`; server mencabut sesi, menolak API/enrollment/envelope untuk deviceId tersebut; grant dan envelope perangkat dihapus/di-retire.
2. **Rotasi K-ACC-WRAP** ke epoch baru sesuai §7 (draft → commit), termasuk re-wrap seluruh K-RES/K-BACKUP aktif ke epoch baru + K-REC-PUB dan distribusi grant ke semua perangkat aktif yang tersisa.
3. **K-RES baru untuk konten mendatang:** perubahan/konten baru setelah insiden memakai K-RES' (rotasi K-RES untuk resource yang diubah/dibuat); versi lama tetap dengan K-RES lama dan tetap dapat dibaca perangkat sah.
4. **Tidak wajib re-enkripsi riwayat** pada jalur lost device, dengan syarat: perangkat dianggap tidak dikuasai penyerang dan data lokalnya terlindungi unlock secret. Risiko residual diungkap: jika unlock secret lemah/tebakan, penyerang dapat membuka data lokal perangkat dan K-RES yang pernah tersimpan di perangkat. Pengguna yang tidak yakin harus memakai jalur compromised.
5. **Tidak wajib rotasi recovery material** kecuali recovery file/key pernah disimpan di perangkat tersebut atau pengguna mencurigai paparan.
6. Remote wipe tidak dijamin (browser/PWA tidak dapat memastikan penghapusan lokal di perangkat yang tidak online). Semua perangkat sah lain menampilkan peringatan dan status rotasi.

### 9.2 Compromised device (kunci diasumsikan bocor)

Asumsi: penyerang dapat mengekstrak semua isi perangkat saat unlocked: K-DEV-SIGN, K-DEV-ENC, K-ACC-WRAP-<epoch> private key yang dipegang perangkat, K-RES/K-BACKUP yang pernah diterima/didekripsi, dan seluruh plaintext yang diakses. Penyerang juga dapat menandatangani statement dengan kunci perangkat tersebut sampai revocation ditegakkan.

Urutan wajib:

1. **Revoke device** (statement + server revoke sesi/API/envelope, delete/retire grant & envelope perangkat). Jika perangkat compromised memiliki `device.revoke`/`device.enroll`/`key.rotate`, waspadai statement liar; semua perubahan directory diverifikasi chain + notifikasi; statement root-signed via recovery menjadi otoritas pemutus konflik. Pertimbangkan blokir sementara semua rotasi/ enrollment kecuali root-signed sampai pembersihan selesai (UI mode "incident").
2. **Rotasi K-ACC-WRAP** ke epoch baru (§7) dan re-wrap semua K-RES/K-BACKUP aktif ke epoch baru + K-REC-PUB.
3. **Rotasi SEMUA K-RES dan K-BACKUP yang dapat diakses akun** → K-RES'/K-BACKUP'; **re-enkripsi seluruh konten aktif dan versi history yang dipertahankan** di bawah kunci baru (setiap objek di-dekripsi lokal dengan kunci lama di perangkat bersih, dienkripsi ulang dengan kunci baru, envelope baru dipublikasikan; versi lama di-retire setelah verifikasi). Konten yang berada di perangkat compromised tidak dapat ditarik; tujuan langkah ini adalah mencegah penyerang membaca konten yang belum pernah diunduhnya dengan wrap key lama + ciphertext lama, dan memulihkan kerahasiaan ke depan.
4. **Rotasi recovery material** (`K-REC-X`/`K-REC-S`) bila recovery key/file pernah ada di perangkat compromised atau unlock-nya aktif saat insiden: root (dari recovery lama) membuat recovery material baru, menandatangani `recovery-rotation`, me-re-seal root bundle, menampilkan recovery key baru sekali; envelope K-RES/K-BACKUP baru di-re-wrap ke `K-REC-PUB` baru; recovery material lama di-retire.
5. **Rotasi root** (`K-ACC-ROOT` → baru) bila perangkat compromised memiliki root key atau pengguna tidak dapat memastikan (mis. perangkat adalah tempat recovery console dijalankan, recovery file tersimpan di perangkat): §10.1.
6. **Re-enrollment perangkat bersih** yang diperlukan; verifikasi fingerprint root out-of-band di semua perangkat yang tersisa; semua perangkat menolak grant/statement epoch lama yang tidak bertanda tangan chain baru.
7. **Audit + disclosure:** tampilkan daftar yang harus dianggap bocor; nyatakan bahwa konten yang sudah diunduh/didekripsi penyerang **tidak dapat dipulihkan kerahasiaannya**. Notifikasi bila ada perubahan directory mencurigakan.

**Scenario matrix ringkas:**

| Skenario | Revoke perangkat | Rotasi wrap epoch | Rotasi K-RES + re-enkripsi | Rotasi recovery | Rotasi root |
|---|---|---|---|---|---|
| Lost device (terkunci, tanpa bukti ekstraksi) | Wajib | Wajib | K-RES baru untuk konten mendatang; re-enkripsi riwayat tidak wajib | Bila recovery material ada di perangkat/curiga | Tidak |
| Compromised device (tanpa root/recovery) | Wajib | Wajib | Wajib semua konten aktif/history yang dipertahankan | Bila recovery pernah terekspos | Tidak (kecuali root terekspos) |
| Compromised device dengan akses root/recovery | Wajib | Wajib | Wajib | Wajib | Wajib |
| Device key (sign/enc) saja bocor tanpa akses kunci lain | Wajib | Wajib (karena grant bisa dibuka dengan K-DEV-ENC yang bocor) | Wajib bila K-RES pernah dipegang perangkat | Bila terekspos | Tidak |

## 10. Kompromi root, rotation root, dan batas kejujuran

### 10.1 Root key compromise atau root rotation

1. **Deteksi:** perubahan root fingerprint/root-rotation tak terduga, notifikasi perangkat, statement dengan issuer tidak dikenal, atau laporan pengguna/insiden. Client **tidak** menerima root baru tanpa konfirmasi pengguna di perangkat (bandingkan fingerprint baru out-of-band).
2. **Persiapan:** di perangkat bersih dengan recovery material, buka root bundle (K-REC-S) atau gunakan root lama; buat `K-ACC-ROOT'` baru dan `K-REC` baru bila perlu.
3. **RootRotationStatement:** `{accountId, oldRootPub, newRootPub, recoveryBundleKeyId, directorySeq, issuerKeyId}` ditandatangani root lama (signature `TBD-SIG-v1`) dan dipublikasikan; client meminta pengguna memasukkan/membandingkan **root fingerprint baru** (dari sumber out-of-band: catatan/recovery file/percakapan dengan pemilik). Tanpa konfirmasi, client tetap memakai root lama dan menampilkan peringatan.
4. **Re-issue kepercayaan:** root baru menandatangani `account-genesis`/`device-cert` untuk perangkat bersih yang di-enroll ulang; semua perangkat lain harus verifikasi ulang fingerprint root dan membuang certificate chain lama yang tidak dapat diverifikasi ke root baru. Revoke semua perangkat lama (termasuk yang tidak compromised) lalu enroll ulang dari perangkat bersih; rotasi recovery (`recovery-rotation`), rotasi K-ACC-WRAP epoch baru, dan rotasi semua K-RES + re-enkripsi konten (mengasumsikan root compromise berarti seluruh rantai kunci harus dianggap terekspos).
5. **Account security:** revoke semua sesi server, re-auth/refresh password/email, aktifkan MFA bila ada, audit log, beri tahu pengguna.
6. **Batas kejujuran:** jika penyerang memegang root lama + recovery material + sesi akun, secara kriptografis penyerang dapat mempublikasikan root rotation tandingan; tidak ada cara kriptografis murni untuk membedakan dua pemilik root. Pemisahnya adalah verifikasi fingerprint out-of-band oleh pengguna di perangkat yang bersih, kontrol server (re-auth, rate limit, session revoke, notifikasi), dan integritas client (T-10/T-11). Konten yang sudah didekripsi penyerang tidak dapat ditarik kembali. Ini dinyatakan eksplisit.

### 10.2 Recovery material compromise

- Jika recovery key/file bocor: penyerang dapat membuka root bundle (K-ACC-ROOT) dan semua envelope K-RES/K-BACKUP yang ditujukan ke K-REC-PUB → anggap seluruh konten dan root terekspos. Prosedur: §10.1 (root rotation + recovery rotation + rotasi penuh) — K-REC baru dihasilkan, root bundle di-re-seal, semua envelope K-RES/K-BACKUP di-re-wrap ke `K-REC-PUB'`, recovery lama di-retire, semua perangkat lama di-re-enroll ulang bila perlu.
- Jika recovery material hilang: tidak dapat dipulihkan lewat recovery; perangkat sah yang masih ada dapat membuat recovery material baru dari recovery console (membutuhkan root; root hanya dapat dibuka dari recovery lama — **catatan:** tanpa recovery lama, root tidak tersedia; namun perangkat sah yang masih memegang K-ACC-WRAP dan K-RES dapat terus beroperasi dan dapat melakukan rotasi K-RES; pembuatan root baru/recovery baru memerlukan prosedur re-root yang ditandatangani perangkat dengan `key.rotate` + konfirmasi out-of-band? **Keputusan terbuka:** apakah perangkat aktif boleh menerbitkan recovery material baru tanpa root lama. Default konservatif: tidak; pengguna harus menyimpan recovery material dengan aman; kehilangan recovery material + kemampuan root rotation ditampilkan sebagai risiko. Root rotation hanya lewat root lama/recovery. Dicatat sebagai open decision §17.)
- UI wajib memperingatkan: jangan menyimpan recovery key di perangkat yang sama, screenshot cloud, atau chat.

## 11. Recovery key: generation, export, restore

- **Generation:** client membuat `K-REC-X` keypair + `K-REC-S` (256-bit). Recovery key yang ditampilkan sekali berisi kedua nilai rahasia (di-encode dengan checksum tampilan; checksum bukan pengganti AEAD). Pengguna mengonfirmasi penyimpanan; nilai tidak dikirim ke server/email/log.
- **Public part:** `K-REC-PUB` (X25519 public) dipublikasikan dalam `account-genesis`/`recovery-rotation` yang ditandatangani root; perangkat memakainya untuk membungkus envelope K-RES/K-BACKUP.
- **Root bundle:** ciphertext disegel K-REC-S (tipe 6), boleh disimpan di server dan/atau file offline. Tidak berisi K-REC private material dalam plaintext.
- **Export file:** opsional file recovery terenkripsi passphrase (tipe 7, Argon2id moderate default, AEAD, AAD header); berisi recovery material (K-REC-X private + K-REC-S) — bukan plaintext key di file. Pengguna dapat menyimpan offline.
- **Restore:** perangkat baru mengambil root bundle (server/file) + memasukkan recovery material/passphrase → membuka root bundle → verifikasi root fingerprint → buka envelope K-RES via K-REC-X → lanjut enrollment Path B (§5.3).
- **Abuse/loss:** tidak ada reset password/admin bypass yang dapat memulihkan konten tanpa recovery material; rate limit + audit + re-auth untuk operasi recovery; rotasi recovery setelah kompromi. Kehilangan recovery material + semua perangkat = data tidak dapat dipulihkan (§14).

## 12. Key directory, initial trust, dan deteksi perubahan

### 12.1 Struktur

- **Directory** = urutan signed statement tipe 8 per akun (`account-genesis`, `device-cert`, `revocation`, `wrap-rotation`, `root-rotation`, `recovery-rotation`), masing-masing membawa `directorySeq` (naik satu per statement) dan `issuerKeyId`. Server menyimpan record statement + `prevHash` (SHA-256 byte statement sebelumnya); client memverifikasi signature dan `prevHash`/sequence secara lokal.
- **Trust anchor** = root fingerprint yang dipin: `F = BLAKE2b-256("TBD-ROOT-FP-v1" || rootPub || accountId)`, ditampilkan sebagai grup angka/hex untuk perbandingan manusia.
- **TOFU (Trust On First Use):** perangkat pertama mem-pin fingerprint root yang dibuatnya. Perangkat berikutnya mem-pin root dari `account-genesis` **setelah** pengguna memverifikasi fingerprint tersebut out-of-band (membandingkan dengan perangkat pertama/catatan/recovery material). Jika pengguna melewati langkah ini, penggantian root/pubkey pada kontak pertama **tidak terdeteksi** — risiko TOFU yang diungkap.
- **Enrollment Path A:** SAS + root fingerprint ditampilkan di kedua perangkat dan dibandingkan pengguna; QR langsung memindahkan public key + nonce + fingerprint tanpa kanal server. SAS mencegah MITM pada pertukaran request; root fingerprint mencegah server menyajikan root palsu. SAS bukan pengganti verifikasi fingerprint out-of-band.
- **Out-of-band verification:** tampilkan fingerprint root (dan fingerprint recovery untuk verifikasi cadangan) di Security Center; pengguna membandingkan dengan perangkat lain/catatan saat pairing, setelah rotasi root, atau bila ada peringatan.

### 12.2 Deteksi perubahan

Client harus:

1. Memverifikasi setiap statement: signature, chain ke pinned root, capability issuer, sequence = terakhir + 1, `prevHash` cocok, tidak revoked.
2. Menyimpan state lokal: `{rootFingerprint, lastSeq, lastStatementHash, knownDevices, wrapEpoch}`. Statement dengan sequence ≤ `lastSeq` tetapi hash/log berbeda = **rollback/forgery** → tolak, kunci data yang sedang diproses gagal, tampilkan peringatan keamanan.
3. Menolak device-cert baru yang tidak diminta (tampilkan notifikasi untuk konfirmasi pengguna; enrollment yang sah seharusnya disertai persetujuan di perangkat lama).
4. Menolak `wrap-rotation` ke epoch yang lebih lama atau melompati sequence; menolak envelope dengan `epoch`/`keyVersion` di luar state directory yang sudah diverifikasi.
5. Mewajibkan konfirmasi fingerprint out-of-band untuk `root-rotation`; menampilkan peringatan untuk `recovery-rotation`.
6. Membandingkan directory head (`lastSeq`, `lastStatementHash`) antar perangkat lewat kanal yang ada (mis. saat pairing/SAS, kirim hash head; jika berbeda, tampilkan peringatan dan minta sinkronisasi) sebagai mitigasi parsial split-view.
7. Menolak memakai public key perangkat/collaborator yang chain-nya tidak valid atau statusnya revoked/konflik.

### 12.3 Jaminan vs mitigasi (jujur)

| Properti | Status di desain MVP | Catatan |
|---|---|---|
| Server tidak dapat memalsukan device cert, envelope, atau statement | **Jaminan desain** (verifikasi signature Ed25519 + chain ke pinned root) | Bergantung pada integritas client yang berjalan; server jahat dapat menyajikan client JS termodifikasi (T-10/T-11), di luar jaminan kriptografis ini |
| Server tidak dapat mengganti public key perangkat yang sudah dipin tanpa terdeteksi | **Jaminan desain** untuk client yang memverifikasi chain + notifikasi perubahan; enrollment baru tetap butuh persetujuan pengguna/SAS | Server dapat menolak melayani (DoS) dan menahan update |
| Rollback directory ke state lama | **Jaminan desain** (sequence + hash chain + state lokal) selama state lokal tidak dihapus/di-rollback bersama; perangkat baru yang belum punya state rentan TOFU | Backup state lokal perlu integritas |
| Verifikasi identitas pertama kali | **TOFU + verifikasi out-of-band (SAS/fingerprint)**; bukan jaminan absolut bila pengguna melewati verifikasi | Enrollment pertama sebelum ada perangkat lain rentan MITM bila recovery dikirim lewat server tanpa fingerprint check |
| Server split-view (head berbeda ke perangkat berbeda) | **Tidak terdeteksi penuh**; hanya mitigasi perbandingan head antar perangkat + out-of-band | Key transparency log (Merkle append-only, inclusion/consistency proof) adalah **rencana**, bukan bagian MVP/klaim saat ini |
| Server tidak dapat membaca konten/kunci | Jaminan desain (E2EE); belum diimplementasikan/diuji | Bergantung pada seluruh konstruksi, envelope, dan review independen |
| Client menerima key directory yang benar saat pertama kali install di perangkat baru | Mitigasi: root fingerprint dari recovery material/catatan; jika server menyajikan root palsu dan pengguna tidak membandingkan → tidak terdeteksi | TOFU residual |

## 13. Password reset vs E2EE recovery, device migration

- Password akun hanya untuk autentikasi server; tidak diturunkan menjadi kunci konten/recovery. Reset password (email/link) hanya memulihkan akses API; **tidak** memulihkan akses konten tanpa perangkat berwenang/recovery material. Server tidak dapat memberikan kunci.
- Password compromise: penyerang tetap butuh perangkat berwenang/unlock atau recovery material; namun dapat mencoba enrollment/recovery abuse (rate limit/audit/re-auth) dan mengubah metadata/API (threat model).
- **Device migration:** enroll perangkat baru (Path A SAS/QR atau Path B recovery) → sinkronkan ciphertext & envelope (Stage 04) → verifikasi konten/kunci → revoke perangkat lama (lost path bila perlu) → rotasi K-RES bila perlu. Menyalin database/private key mentah bukan default; ekspor lokal terenkripsi harus dilindungi passphrase kuat dan tidak diunggah plaintext ke cloud. Migrasi gagal tidak menghapus sumber.
- **Account deletion/key destruction:** lokal — logout/lock menghapus sesi, mengunci key store, hapus kunci lokal & recovery snapshot bila pengguna memilih hapus data; server — tombstone/hapus statement, envelope, ciphertext sesuai jadwal (retensi TBD ADR); crypto-shredding efektif untuk data yang tidak disalin pihak lain; salinan pengguna/collaborator/provider tidak terhapus. Recovery material di tangan pengguna tetap tanggung jawab pengguna.

## 14. Konsekuensi kehilangan seluruh recovery material (jujur)

- Jika pengguna kehilangan semua perangkat berwenang **dan** semua recovery material (recovery key, file recovery/passphrase, kunci backup), maka root bundle, envelope K-RES/K-BACKUP yang hanya dapat dibuka K-REC-X, dan seluruh konten E2EE **tidak dapat dipulihkan oleh siapa pun**, termasuk Owner/Admin. Ini konsekuensi desain tanpa backdoor.
- Multi-device aktif dan backup terenkripsi dengan kunci yang dipegang pengguna adalah mitigasi; keduanya tetap memerlukan material kunci.
- Kehilangan sebagian (mis. satu perangkat) dapat dipulihkan dengan perangkat lain atau recovery material, diikuti revoke/rotasi.
- Pengguna harus diberi peringatan eksplisit saat setup, saat mengekspor recovery, dan sebelum menghapus perangkat terakhir; Security Center menampilkan status perangkat/recovery/epoch secara truthfully.

## 15. Pencegahan Owner/Admin mengakses private key atau plaintext

1. **Tidak ada escrow atau recovery backdoor.** Server tidak pernah menerima private key (K-ACC-ROOT, K-DEV-*, K-ACC-WRAP, K-REC-X, K-REC-S), plaintext content key, atau root bundle plaintext. Tidak ada endpoint admin untuk dekripsi, ekspor kunci, atau reset E2EE.
2. **Server ciphertext-only:** konten sebagai envelope AEAD; content key hanya encrypted envelope untuk public key penerima; recovery material tidak pernah dikirim ke server plaintext. Admin hanya melihat metadata minimum (`METADATA_INVENTORY.md`).
3. **Recovery hanya oleh pengguna:** satu-satunya jalur tanpa perangkat sah adalah recovery material pengguna; server tidak dapat membuka root bundle atau envelope.
4. **Admin plane terpisah:** Admin Dashboard tidak memiliki permission membaca konten privat, private key, content key, K-REC, atau BYOK key. RBAC admin, re-auth, audit log, separation of duties (Technical Architecture §16).
5. **Kunci lokal dilindungi unlock secret perangkat**; log/telemetry tidak memuat kunci/plaintext (redaksi diperluas). Root key tidak berada di perangkat kerja.
6. **Audit independen** atas desain dan implementasi, termasuk uji upaya admin/insider untuk memperoleh kunci.

**Batas kepercayaan dan residual risk:** server/insider dengan kendali infrastruktur masih dapat (a) membaca metadata, (b) menghapus/mengubah ciphertext atau metadata (availability/integrity), (c) menyajikan kode client JavaScript yang dimodifikasi untuk mencuri key saat unlock, atau (d) memanipulasi key directory dalam batas yang dijelaskan §12.3. Mitigasi: CSP/update trust, verified build/code transparency, signature key directory, monitoring, independent review, dan pengungkapan risiko. Tidak boleh mengklaim Owner/Admin secara absolut mustahil mengakses konten tanpa membuktikan kontrol kriptografis **dan** operasional.

## 16. Pemetaan ke konten wajib MVP

| Konten/requirement | Key/objek | Lifecycle yang berlaku |
|---|---|---|
| Notepad Rich Text/Markdown/Plain Text | K-RES per dokumen + envelope tipe 4 ke wrap epoch + K-REC-PUB | Create, edit, version history, backup, delete, restore, rotate, revoke device |
| Code Editor contents | K-RES per dokumen + envelope | Sama; metadata bahasa/format tidak plaintext di server |
| Workspace documents/files/attachments | K-RES per dokumen/file/attachment; attachment besar dapat streaming/chunk dengan kunci turunan berlabel future suite | Upload/download ciphertext, backup, delete, rotasi, revoke |
| Saved AI conversations/prompts/context/outputs | K-RES per percakapan/output + envelope; consent metadata terpisah | Simpan, history, backup, delete, konsen/rotasi |
| Collaboration content/comments/discussions | K-RES per resource bersama + envelope per akun collaborator berwenang (K-ACC-WRAP epoch mereka) | Invite, role, revocation (rotasi future), history policy, leave/remove |
| Backups dan version history | K-RES/K-BACKUP + envelope ke wrap epoch + K-REC-PUB; key ID per versi | Backup, restore, verifikasi key association, retensi, delete, rotate |

## 17. Urutan keputusan dan hal yang masih terbuka untuk ADR/review

**Urutan tetap (konsisten dengan `INDEPENDENT_SECURITY_REVIEW_PLAN.md` §1 dan `STAGE_03_E2EE.md`):**

1. Stage 03A Revision 1 (dokumen ini + empat dokumen keamanan lain + prompt stage) selesai dan di-commit.
2. **Independent design review** atas dokumen dan keputusan desain (termasuk calon ADR-0001/0002/0004 yang diturunkan dari dokumen ini).
3. Assistant/maintainer menangani temuan review: perbaikan desain/dokumen, lalu **finalisasi ADR** (ADR-0001/0002/0004 beserta ADR kriptografi) dengan konfirmasi/review lanjutan bila perbaikan mengubah protokol.
4. Setelah ADR final dan temuan Critical/High desain ditutup/diterima tertulis oleh reviewer, gate Stage 03B terbuka; Stage 03B dijalankan dengan prompt terpisah.

**Keputusan yang masih membutuhkan reviewer/ADR (tidak mengubah konstruksi inti):**

- Apakah perangkat aktif dengan `key.rotate` boleh membuat recovery material baru tanpa root lama (default: tidak; hanya lewat root/recovery).
- Batas `delegationDepth` (default maksimum 2) dan capability default perangkat baru.
- Parameter Argon2id final + kebijakan auto-lock/unlock secret perangkat (passphrase vs WebAuthn/OS credential).
- Encoding recovery key, format checksum, dan format file recovery.
- Kebijakan retensi envelope/statement revoked, envelope epoch lama setelah commit, dan backup.
- Kebijakan historical versions setelah collaborator revocation dan setelah compromised-device rotation (default: re-enkripsi wajib untuk compromised; opsional/eksplisit untuk collaborator history).
- Key transparency log sebagai mitigasi split-view (rencana; butuh desain dan stage sendiri).
- Dukungan passkey/WebAuthn dan hardware-backed key (peningkatan, bukan baseline yang diklaim).
- Retensi konkret (hari/bulan) untuk envelope, statement, audit, backup (ADR operasional Stage 03B/08).

## 18. Status dan bukti

- Stage 03A hanya dokumentasi/analisis. Tidak ada kriptografi, dependency, schema, auth, atau IndexedDB yang diubah; tidak ada secret/plaintext key yang tersimpan.
- Belum diimplementasikan/diuji: SEC-04..SEC-09, SEC-18, SEC-19 dan seluruh multi-device/recovery/rotation/delegation/directory tests. Status: **Design Ready for Independent Review**; bukan Stage 03 acceptance, bukan E2EE Verified.
