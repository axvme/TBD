# Key Lifecycle Design — Stage 03A, Revision 3 (E2EE Design and Security Readiness)

**Status:** Design Ready for Independent Review — documentation/design only. Encryption/key management is NOT implemented and NOT verified. Desain ini draft untuk ditinjau independen dan difinalisasi sebagai ADR; tidak ada klaim E2EE tersedia.
**Date:** 2026-12-19
**Revision:** Revision 3 (2026-12-19), base commit `ae68c7269bc3a896dfbd6856c5d8435c55fdf49b`; menggantikan Revision 2 (base `78716bd661cfc6107a12e099e7bea1e98749c1e4`), Revision 1 (base `b218e073e032479860989e7e9066c86026312ce2`), dan Revision 0 (base `0bdff5b0dbeb9d289f879d8e9defe259d6049f53`).
**Related:** `THREAT_MODEL.md` (T-03, T-05, T-15, T-22, T-31, T-32, T-35, T-41..T-50), `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md`, `METADATA_INVENTORY.md`, ADR-0002, PRD §14/§25, Technical Architecture §14/§15.8, Security Test Plan SEC-04..SEC-09/SEC-18/19.

## 0. Ringkasan revisi 3 — temuan audit tambahan F-17..F-18

| ID | Temuan | Penanganan | Bagian |
|---|---|---|---|
| F-17 | Manifest rotasi tidak membuktikan kelengkapan inventaris karena daftar envelope berasal dari server; ack tidak membuktikan verifikasi kelengkapan. | Inventory commitment bertanda tangan `TBD-INV-v1` per perangkat (`inventorySeq` + `prevInventoryHash` + snapshot entri + `inventoryRoot`); manifest rotasi wajib mencakup gabungan commitment perangkat aktif; DRAFT mengikat `inventoryCommitments`; ack mengikat commitment + `inventoryVerified`/`manifestCoversInventory`; commit memuat `inventorySetHash` dan ditolak tanpa kelengkapan; waiver offline tidak membatalkan kelengkapan; recovery lewat `wrap-rotation-repair`; kunci/envelope lama tidak di-retire sebelum gerbang retensi. | §7.2–§7.6; `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3, §8.7 |
| F-18 | Supersession root-signed di atas chain immutable belum memiliki aturan replay deterministik. | Chain tetap immutable; supersession adalah lapisan semantik deterministik: pemilihan canonical chain, supersession closure, invalidasi dependen, replay dari genesis, rekonstruksi state tanpa memutus sequence, resolusi seq sama, fail-closed bila tidak dapat dibuktikan. | §12.4, §12.7; `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.6 |

## 0a. Ringkasan revisi 2 — temuan audit tambahan F-13..F-16 (dipertahankan)

| ID | Temuan | Penanganan | Bagian |
|---|---|---|---|
| F-13 | `prevHash` di luar signed payload | `prevHash` masuk canonical JSON statement; genesis anchor deterministik; `statementHash`; verifikasi urutan/rollback/fork terhadap state lokal; perilaku gap/duplikat/konflik. | §12.2, §12.4; `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.1–§8.5 |
| F-14 | Public key wrapping awal tidak dipublikasikan | `initialWrapPub`, `initialWrapEpoch = 1`, `initialWrapKeyId` masuk `account-genesis` bertanda tangan root; verifikasi terhadap grant dan rotasi. | §4, §5.2, §6, §12.3 |
| F-15 | State machine rotasi belum deterministik | `IDLE → DRAFT → COMMITTED` / `DRAFT → ABORTED`; statement DRAFT/commit/abort bertanda tangan + objek ack bertanda tangan; manifest hash, ack set, offline waiver, timeout, retry, crash recovery. | §7 |
| F-16 | Resolusi konflik directory belum deterministik | Matriks 8 kasus + pemisahan validitas signature, otorisasi issuer, urutan, effective time, trust anchor, split-view; fail-closed. | §12.4–§12.6 |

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
| Key directory | "server tidak boleh mengganti key tanpa signature" | Signed statement chain (`account-genesis`, `device-cert`, `revocation`, `wrap-rotation`, `wrap-rotation-commit`, `wrap-rotation-abort`, `root-rotation`, `recovery-rotation`), sequence/hash chain, pinned root fingerprint, TOFU, SAS, out-of-band, deteksi rollback; split-view diakui; key transparency = rencana | Server jahat tidak boleh bisa menyisipkan key palsu tanpa terdeteksi |
| Signed statement / `prevHash` (revisi 2) | `prevHash` + sequence disimpan server di luar signed payload | `prevHash` ada **di dalam** canonical JSON payload yang ditandatangani; genesis memakai anchor `BLAKE2b-256("TBD-STATEMENT-GENESIS-v1" \|\| rootPub \|\| accountId)`; `statementHash` atas envelope lengkap; state lokal `{lastSeq, lastHeadHash}`; gap/duplikat/konflik/rollback/fork fail-closed | Server tidak boleh mengubah urutan/hash tanpa gagal verifikasi (F-13) |
| Initial wrapping public key (revisi 2) | `K-ACC-WRAP-1` tidak disebut di `account-genesis` | `account-genesis` root-signed memuat `initialWrapEpoch = 1`, `initialWrapKeyId = K-ACC-WRAP-PUB:1`, `initialWrapPub`; perangkat baru mencocokkan public key turunan private key grant dengan `initialWrapPub`; rotasi berantai dari epoch 1 | Binding publikasi awal ke identitas akun (F-14) |
| Rotation state machine (revisi 2) | Dua fase naratif; commit/ack tidak terikat manifest lengkap | State machine deterministik `IDLE → DRAFT → COMMITTED` / `DRAFT → ABORTED`; manifest hash + daftar grant + `ackSetHash` + `offlineWaivers` di commit bertanda tangan; ack bertanda tangan mengikat `rotationId`, `newEpoch`, `manifestHash`, `directorySeq`, hasil verifikasi grant, smoke test; epoch lama tidak dihapus sebelum commit | Server tidak dapat memalsukan commit/ack; tidak ada silent data loss (F-15) |
| Resolusi konflik directory (revisi 2) | Belum ada aturan rinci | Matriks 8 kasus + pemisahan signature/otorisasi/urutan/effective time/trust anchor/split-view; root-signed `supersedes`; konflik tak terselesaikan fail-closed | Deterministik dan aman (F-16) |
| Kelengkapan inventaris rotasi (revisi 3) | Manifest dihitung dari key store lokal + daftar envelope server; server dapat menghilangkan objek; ack hanya verifikasi grant + smoke test | Inventory commitment `TBD-INV-v1` bertanda tangan per perangkat + rantai per perangkat; manifest = gabungan commitment perangkat aktif; `inventorySetHash` di commit; ack mengikat commitment/cakupan; commit ditolak tanpa kelengkapan; waiver tidak pernah mengurangi cakupan; `wrap-rotation-repair`; kunci/envelope lama tidak di-retire sebelum gerbang retensi | Server jahat tidak dapat membuat manifest tidak lengkap tanpa terdeteksi (F-17) |
| Supersession di atas chain immutable (revisi 3) | `supersedes` root-signed membatalkan statement delegated tanpa aturan replay | Riwayat/chain immutable tidak ditulis ulang; supersession semantik deterministik (canonical chain selection, closure, dependen, replay genesis, rekonstruksi state, matriks seq sama) | Semua perangkat mencapai state semantik sama dari chain yang sama (F-18) |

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
2. Client membuat `account-genesis` (payload §8.2–§8.3) berisi `rootPub`, `recoveryPub`, `initialWrapEpoch = 1`, `initialWrapKeyId = K-ACC-WRAP-PUB:1`, `initialWrapPub` (X25519 public key dari `K-ACC-WRAP-1`), `suite = 1`, `envVersion = 1`, `createdAt`, `directorySeq = 1`, `prevHash = genesis anchor` (`BLAKE2b-256("TBD-STATEMENT-GENESIS-v1" || rootPub || accountId)`), ditandatangani K-ACC-ROOT; dan `device-cert` perangkat 1 (capability: `device.enroll`, `device.revoke`, `key.rotate`, `delegationDepth = 2`) dengan signature K-ACC-ROOT pada `directorySeq = 2`, `prevHash = statementHash(genesis)`.
3. Client membuat **root bundle**: plaintext = K-ACC-ROOT private key (32 byte seed) + metadata (accountId, keyId, versi). Disegel dengan key turunan `K-REC-S` (HKDF-SHA-256 + XChaCha20-Poly1305, envelope tipe 6, AAD = header). Ciphertext root bundle boleh disimpan di server (server tidak dapat membukanya) dan/atau diunduh sebagai file.
4. Client membuat **recovery material**: recovery key (berisi `K-REC-X` private key + `K-REC-S`, ditampilkan sekali dengan checksum tampilan) dan opsional **recovery file** terenkripsi passphrase (envelope tipe 7; berisi recovery material yang sama). Pengguna wajib mengonfirmasi penyimpanan.
5. Client menampilkan **root fingerprint** (`BLAKE2b-256("TBD-ROOT-FP-v1" || rootPub || accountId)`) sebagai deretan grup angka/hex untuk dicatat/dibandingkan out-of-band; client menyimpan fingerprint ini sebagai pin lokal bersama **directory head** `{lastSeq, lastHeadHash}` yang dihitung dari chain genesis + device-cert yang baru ditandatangani.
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
5. Server menyimpan statement + envelope; tidak dapat membuka grant. Perangkat B memverifikasi signature/chain/directory (`prevHash` + sequence terhadap genesis yang root fingerprint-nya sudah diverifikasi out-of-band/SAS; `account-genesis` memuat `initialWrapPub`), **membuka grant** dan memeriksa `crypto_scalarmult_base(private key hasil unwrap) == payload.account-genesis.initialWrapPub` untuk grant epoch 1 (epoch lain: public key == `newPub` pada `wrap-rotation-commit` yang diakui), lalu menarik envelope K-RES/K-BACKUP. Ketidakcocokan public key = tolak grant dan laporkan error, bukan memakai key tersebut.
6. Semua perangkat aktif lain melihat statement `device-cert` baru di directory; UI menampilkan notifikasi "perangkat baru ditambahkan" dengan deviceId/label/fingerprint dan capability. Enrollment pending/expired/replayed ditolak; approval perangkat lama dapat dibatalkan sebelum selesai; audit event tanpa key material.

### 5.3 Enrollment perangkat baru — Path B (recovery material, tanpa perangkat sah)

1. Perangkat baru membuat K-DEV baru; pengguna memasukkan recovery material (recovery key atau recovery file + passphrase) **di perangkat baru**, tidak pernah dikirim ke server.
2. Client mendekripsi root bundle (tipe 6 dengan K-REC-S atau tipe 7 dengan passphrase) dari file lokal/server → memperoleh `K-ACC-ROOT` private key di memori; memverifikasi rootPub cocok dengan root fingerprint yang dimasukkan/dipindai pengguna (dari catatan/out-of-band). Ketidakcocokan → tolak.
3. Client menggunakan `K-REC-X` private key untuk membuka envelope K-RES/K-BACKUP yang ditujukan ke `K-REC-PUB` (tipe 4, `epoch = 0`, `recipientKeyId = K-REC-PUB`).
4. Client membuat epoch wrapping baru `K-ACC-WRAP-<epoch+1>` (epoch lama tidak dapat dipakai karena private key-nya tidak ada di perangkat baru); `K-ACC-ROOT` menandatangani `wrap-rotation`, `device-cert` perangkat baru (root path), dan statement lain yang diperlukan; root juga dapat menandatangani `revocation` untuk perangkat lama yang hilang.
5. Perangkat baru me-re-wrap seluruh K-RES/K-BACKUP aktif ke `K-ACC-WRAP-PUB` epoch baru **dan** ke `K-REC-PUB`; membuat grant epoch baru untuk perangkat aktif lain yang akan disinkronkan kemudian (mereka membuka grant setelah verifikasi chain); epoch lama ditandai retired untuk envelope baru (konten lama tetap dapat dibaca perangkat lain dari K-RES yang sudah dimiliki atau dari re-wrap baru).
6. Root private key dihapus dari memori/perangkat (`memzero` + hapus variabel); server hanya menerima statement + envelope bertanda tangan. Server tidak dapat melakukan Path B tanpa recovery material.

### 5.4 Revocation statement dan batas delegasi

- `revocation` menyebut `deviceId`, `deviceCertHash`, alasan, `effectiveAt`, dan ditandatangani K-ACC-ROOT atau perangkat dengan capability `device.revoke`; berlaku ke depan mulai posisi statement di chain.
- Semua perangkat menolak certificate yang memiliki revocation valid; konflik (mis. dua revocation berbeda pada sequence sama, revocation bersaing, atau statement bersaing) → client fail-closed sesuai §12.4 dan menolak memakai perangkat yang disengketakan sampai ada statement root-signed atau pengguna menyelesaikan lewat recovery.
- Perangkat dengan `device.revoke` dapat mencabut perangkat lain (termasuk yang compromised); penyalahgunaan revocation oleh perangkat compromised dimitigasi oleh root-signed supersede, notifikasi semua perangkat, dan recovery rotation. Ini residual risk yang diungkap (T-41).

## 6. Wrapping resource key dan distribusi kunci

- `K-RES`/`K-BACKUP` dibuat acak 256-bit per resource/backup. Konten dienkripsi dengan AEAD + AAD header (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §6, §8).
- Setiap resource/backup memiliki **dua envelope tipe 4** per akun penerima:
  1. `recipientKeyId = K-ACC-WRAP-PUB:<epoch>` (akun pemilik; epoch aktif), `epoch = active epoch`, `keyVersion` = versi kunci resource; dan
  2. `recipientKeyId = K-REC-PUB` (recovery wrapping public key), `epoch = 0`.
- Envelope tipe 4 dibuat oleh perangkat yang membuat/memegang K-RES; pengirim menandatangani dengan K-DEV-SIGN (chain valid) atau K-ACC-ROOT (jalur recovery). `shared = crypto_scalarmult(eph_sk, recipient_pk)`. `senderKeyId` = device key ID atau `K-ACC-ROOT`; `keyId = K-RES:<uuid>`; `keyVersion` = versi resource key; `resourceId` = ID resource; `accountId` = akun pemilik resource. Lihat `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §6 untuk langkah lengkap.
- **Collaborator (Stage 05):** envelope K-RES tambahan ditujukan ke `K-ACC-WRAP-PUB:<epoch>` milik akun collaborator (dibaca dari directory collaborator yang ditandatangani chain-nya sendiri dan diverifikasi sesuai §12.3: fingerprint root cocok dengan yang diverifikasi out-of-band/QR, genesis memuat `initialWrapPub`, chain berurutan sampai commit terakhir; epoch 1 memakai `initialWrapPub`); `senderKeyId` = perangkat Owner yang berwenang. Akun collaborator tidak dapat membuka envelope yang ditujukan ke akun lain.
- Server menyimpan envelope beserta metadata routing (`recipientKeyId`, `keyId`, `epoch`, `keyVersion`, `resourceId`); isi envelope ciphertext + signature. Server tidak dapat membuka, memalsukan, atau membuat envelope atas nama perangkat (signature diperlukan).

## 7. Rotasi account wrapping key (`K-ACC-WRAP-<epoch>`)

**Trigger:** perangkat hilang/dicabut, perangkat compromised, kecurigaan kompromi, rotasi kebijakan, atau flow recovery Path B. **Pelaku:** perangkat aktif dengan capability `key.rotate` (atau root via recovery). **Catatan:** rotasi epoch wrap hanya mengubah kunci pembungkus K-RES; isi konten tidak otomatis berubah. Rotasi K-RES adalah prosedur terpisah (§8, §9).

### 7.1 State machine per akun (deterministik)

State rotasi diturunkan **hanya dari statement chain yang sudah diverifikasi** (bukan dari flag server). Local journal hanya cache UI/ketahanan crash; bila berbeda dari chain, chain menang.

| State | Arti | Epoch aktif | Envelope epoch baru | Transisi keluar |
|---|---|---|---|---|
| `IDLE` | Tidak ada rotasi pending | `E` | Dilarang | `wrap-rotation` (DRAFT) valid → `DRAFT` |
| `DRAFT` | Draft bertanda tangan diterima; staging envelope/grant dan pengumpulan ack | `E` (tetap) | Hanya staged, terdaftar di `newManifestHash`; tidak dipakai untuk konten baru | `wrap-rotation-commit` valid lengkap → `COMMITTED`; `wrap-rotation-abort` valid → `ABORTED`; draft kedaluwarsa → tetap `DRAFT` inert: commit baru setelah `expiresAt` ditolak, abort oleh issuer DRAFT/root/`key.rotate` dapat diterbitkan; verifikasi chain commit lama oleh perangkat offline tetap sah |
| `COMMITTED` | Epoch `E' = E+1` aktif; `E` retired untuk envelope baru (kunci/envelope lama tetap disimpan sampai gerbang retensi §7.6) | `E'` | Wajib `E'` | Terminal; rotasi berikutnya mulai `IDLE` dengan draft baru `E' → E'+1`; objek yang ditemukan terlambat dipulihkan lewat `wrap-rotation-repair` (§7.5) tanpa mengubah state/epoch |
| `ABORTED` | Draft ditutup tanpa perubahan epoch | `E` | Dilarang; staged `E'` dihapus/di-retire | Draft baru dengan keypair/`rotationNonce` baru → `DRAFT` (epoch tujuan tetap `E+1`) |

Aturan transisi wajib (semua diperiksa terhadap state sebelum statement):

- `IDLE → DRAFT`: statement `wrap-rotation` (DRAFT) ditandatangani issuer dengan `key.rotate` (atau root) yang sah pada state sebelum DRAFT; `oldEpoch == E` (epoch aktif), `newEpoch == E+1`, `oldPub ==` public key aktif (epoch 1: `initialWrapPub` dari `account-genesis`), `newPub` = public key X25519 baru yang belum pernah dipakai; `expiresAt > createdAt`; `rotationNonce` 16 byte random baru; tidak ada konflik directory/pending lain; `grants` mencakup semua perangkat aktif pada state itu dengan `deviceEncKeyId` valid. Pelaku menulis journal lokal sebelum upload.
- `DRAFT → COMMITTED`: statement `wrap-rotation-commit` harus memenuhi **semua** syarat di §7.3. `rotationId` = `statementHash` DRAFT. Commit yang tidak lengkap/tidak valid **ditolak seluruhnya**; state tetap `DRAFT`.
- `DRAFT → ABORTED`: `wrap-rotation-abort` valid bila ditandatangani (a) issuer DRAFT yang sama, (b) root, atau (c) perangkat dengan `key.rotate` setelah `expiresAt`. Abort hanya berlaku bila belum ada commit valid untuk `rotationId` itu. Bila commit dan abort sama-sama valid pada posisi konflik → aturan `KEY_LIFECYCLE_DESIGN.md` §12.4 (root menang; selain itu fail-closed). Private key epoch `E'` dan staged envelope/grant dihapus setelah abort; data konten tidak disentuh.
- `COMMITTED` tidak dapat di-abort. Epoch lama tidak boleh dihapus sebelum `COMMITTED` terverifikasi.
- Setelah `COMMITTED`, mulai rotasi berikutnya berarti state kembali `IDLE` dengan `E = E'+1`; draft berikutnya `oldEpoch = E'`.

### 7.2 Format statement dan objek ack

Semua statement adalah envelope tipe 8 dengan canonical JSON v1 dan `prevHash` di dalam payload (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.1–§8.3). Field `body`:

**DRAFT — `wrap-rotation`** (ditandatangani issuer; `directorySeq` = posisi DRAFT):
`rotationNonce (b64u16)`, `oldEpoch`, `newEpoch`, `oldPub`, `newPub`, `reason`, `expiresAt`, `inventoryCommitments[{deviceId, inventorySeq, inventoryCommitmentHash}]` (urut `deviceId`), `targetManifestHash`, `newManifestHash`, `grants[{deviceId, deviceEncKeyId, grantEnvelopeHash}]` (urut `deviceId`). `rotationId = statementHash` statement ini.

- `targetManifestHash` = hash manifest **seluruh envelope lama yang harus di-re-wrap** (`{keyId, keyVersion, hash(oldEnvelope)}` terurut).
- `newManifestHash` = hash manifest **seluruh envelope baru** (`{keyId, keyVersion, hash(envelope epoch E'), hash(envelope K-REC-PUB)}` terurut). Setiap target wajib punya pasangan envelope epoch `E'` dan envelope `K-REC-PUB` yang tetap. Kedua manifest wajib mencakup gabungan entri `active` dari semua `inventoryCommitments` yang dirujuk (§7.5).
- `inventoryCommitments` = satu commitment `TBD-INV-v1` terbaru yang terverifikasi untuk setiap perangkat aktif (termasuk issuer); `inventoryCommitmentHash` = SHA-256 berdomain dari commitment (format byte-level `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3).
- `grants` = daftar perangkat penerima grant epoch `E'`; setiap `grantEnvelopeHash` = SHA-256 byte envelope tipe 5. Grant envelope sendiri bertanda tangan issuer, recipient `K-DEV-ENC` perangkat, AAD `epoch = E'`, `keyId = K-ACC-WRAP:E'`, `keyVersion = E'`.

**Inventory commitment — objek `TBD-INV-v1`** (bukan statement ledger; ditandatangani `K-DEV-SIGN` perangkat): `accountId`, `deviceId`, `deviceKeyId`, `inventorySeq`, `prevInventoryHash`, `directorySeq`, `directoryHeadHash`, `epoch`, `entryCount`, `inventoryRoot`, `entries[{keyId, keyVersion, resourceId, objectKind, state}]`. Perangkat menerbitkan commitment baru setiap perubahan inventaris aktif (buat/hapus/tombstone/rotasi K-RES/backup/versi yang dipertahankan). Format byte-level dan hash di `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3.

**ACK — objek `TBD-ACK-v1`** (bukan statement ledger; ditandatangani `K-DEV-SIGN` perangkat): mengikat `rotationId`, `accountId`, `newEpoch`, `manifestHash` (= `newManifestHash` DRAFT), `manifestDirectorySeq` (= `directorySeq` DRAFT), `manifestStatementHash` (= `rotationId`), `deviceId`, `deviceKeyId`, `grantEnvelopeHash`, `grantVerified = true`, `grantPubKeyMatches = true` (public key hasil unwrap grant == `newPub`), `inventorySeq`, `inventoryCommitmentHash` (commitment perangkat pengirim yang dirujuk DRAFT), `inventoryVerified = true`, `manifestCoversInventory = true`, `smokeTest {result, sampleKeyId, sampleEnvelopeHash}`, `ackedAt`. Format byte-level dan `ackSetHash` di `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3. Ack tanpa key material.

**COMMIT — `wrap-rotation-commit`** (ditandatangani issuer; `directorySeq` posisi COMMIT): `rotationId`, `oldEpoch`, `newEpoch`, `newPub`, `manifestHash` (= `newManifestHash` DRAFT), `inventorySetHash` (= SHA-256 berdomain atas himpunan `inventoryCommitmentHash` yang dirujuk), `ackSetHash`, `ackCount`, `offlineWaivers[{deviceId, reason}]` (urut `deviceId`).

**ABORT — `wrap-rotation-abort`**: `rotationId`, `reason`.

**REPAIR — `wrap-rotation-repair`** (statement tipe 8; ditandatangani root atau device `key.rotate` aktif; `directorySeq` posisi repair): `rotationId`, `epoch`, `manifestHash`, `repairManifestHash`, `addedEntries[{keyId, keyVersion, newEntryHash}]` (urut `keyId`, `keyVersion`).

### 7.3 Syarat commit (semua wajib; tidak ada commit parsial)

1. Signature dan otorisasi issuer commit sah pada state sebelum commit (root atau device dengan `key.rotate`; device cert belum revoked). Bila issuer DRAFT telah dicabut sebelum commit, commit **tidak sah**; rotasi harus di-abort dan draft baru dibuat dengan keypair epoch baru oleh issuer sah (karena private key epoch baru yang dibuat issuer compromised harus dianggap bocor).
2. `rotationId`, `oldEpoch`, `newEpoch`, `newPub`, `manifestHash` sama persis dengan DRAFT dan state (`E` aktif, `E' = E+1`).
3. **Kelengkapan manifest terautentikasi (F-17):** manifest (`targetManifestHash`/`newManifestHash`) wajib mencakup **gabungan entri `active`** dari setiap commitment `TBD-INV-v1` yang dirujuk DRAFT, ditambah entri lokal issuer yang terverifikasi. Setiap entri wajib punya (a) envelope tipe 4 epoch `E'` valid (signature issuer sah, AAD header cocok, recipient `K-ACC-WRAP-PUB:E'`), dan (b) envelope `K-REC-PUB` tetap ada. Commitment perangkat aktif harus dapat diambil dan diverifikasi (signature perangkat aktif, rantai `inventorySeq`/`prevInventoryHash`, `inventoryRoot`, `directorySeq`/`directoryHeadHash` cocok); `inventorySetHash` commit harus sama dengan hash himpunan commitment DRAFT. Daftar server yang tidak lengkap terdeteksi karena entri commitment tidak ada di manifest; commitment yang hilang/ditahan server → commit tidak sah, tetap DRAFT/pending dengan error terlihat.
4. **Kelengkapan grant & ack:** setiap perangkat aktif pada state DRAFT punya grant di `grants`; setiap perangkat aktif punya ack valid yang mengikat `rotationId`, `newEpoch`, `manifestHash`, `manifestDirectorySeq`, verifikasi grant, commitment inventarisnya (`inventorySeq`/`inventoryCommitmentHash`), `inventoryVerified`/`manifestCoversInventory`, dan smoke test `pass` — kecuali perangkat yang tercantum di `offlineWaivers`.
5. **Offline waiver (tidak pernah melemahkan kelengkapan):** dipakai hanya bila perangkat offline; commit mencantumkan `deviceId` + `reason`; perangkat lain menampilkan peringatan "commit tanpa ack perangkat X"; grant untuk perangkat tersebut tetap wajib ada; **commitment terakhir perangkat tersebut tetap wajib dirujuk, terverifikasi, dan tercakup penuh di manifest**. Perangkat tanpa commitment tersimpan → commit tidak dapat dibuktikan lengkap → ditolak, bukan waiver. Waiver adalah keputusan pengguna eksplisit yang dicatat di statement bertanda tangan; server tidak dapat menambahkannya tanpa signature.
6. `ackSetHash`/`ackCount` cocok dengan himpunan ack yang diverifikasi (tidak boleh memuat ack ganda/palsu); minimal ack dari issuer commit sendiri atau satu perangkat aktif lain harus ada bila ada perangkat lain.
7. Commit diterima sebelum `expiresAt` DRAFT (dibandingkan dengan waktu lokal device yang memverifikasi; bila perangkat offline memverifikasi setelah `expiresAt`, commit tetap sah bila posisi chain-nya valid — expiry membatasi penerbitan commit baru, bukan verifikasi chain).
8. Bila semua syarat terpenuhi, client menerapkan `E' = E+1` aktif dan `E` retired untuk envelope baru secara atomik; bila gagal satu syarat, state tetap `DRAFT`.

### 7.4 Offline, timeout, abort, retry, partial failure, dan crash recovery

- **Offline device:** tetap membaca konten lama dengan epoch `E`; grant `E'` sudah tersedia di staged manifest. Perangkat ini tetap wajib menerbitkan commitment inventaris saat online; DRAFT yang merujuk commitment lama tanpa mencakup perubahan lokalnya akan ditolak perangkat itu (`manifestCoversInventory = false`) sehingga DRAFT tidak dapat commit sampai draft baru dibuat. Bila perangkat dicakup waiver, commitment terakhirnya tetap wajib tercakup di manifest; objek yang belum pernah di-commit hanya terdeteksi saat perangkat kembali online (§7.5). Setelah online: verifikasi chain (gap/rollback/fork ditolak), bila melihat COMMIT ia menerapkan `E'`, memverifikasi grant + smoke test, mengirim ack (boleh setelah commit; dicatat sebagai bukti lanjutan, tidak mengubah statement). Bila ia sempat membuat envelope baru dengan epoch `E` sebelum melihat COMMIT, envelope itu tidak sah untuk konten baru: client menandai "perlu re-wrap", konten lokal tetap ada, tidak ada silent data loss; perangkat ber-epoch `E'` membuat ulang envelope di `E'`.
- **Timeout/kedaluwarsa:** setelah `expiresAt`, DRAFT tidak menerima commit baru. Perangkat dapat menerbitkan `wrap-rotation-abort` (issuer DRAFT, root, atau `key.rotate` setelah expiry); epoch `E` tetap aktif sampai itu terjadi. Default `expiresAt` (usulan ADR: 24 jam) belum final.
- **Abort aman:** hanya sebelum COMMITTED; tidak menghapus data/kunci lama; menghapus private key `E'` dan staged envelope/grant. Draft baru wajib memakai `rotationNonce` + keypair `E'` baru (tidak boleh memakai ulang `newPub` yang pernah di-abort).
- **Retry idempotent:** upload ulang byte yang sama tidak mengubah state; kegagalan upload sebagian hanya berarti DRAFT belum lengkap dan tidak boleh di-commit. Tidak ada retry dengan potongan manifest berbeda tanpa draft baru.
- **Partial failure:** manifest/grant/ack tidak lengkap → tetap DRAFT; tidak ada penghapusan epoch/envelope lama; UI menampilkan objek yang hilang.
- **Crash aplikasi/browser:** state lokal dibangun ulang dari chain terverifikasi + journal lokal (`{rotationId, phase, stagedEnvelopeHashes, pendingAcks}`) yang ditulis atomik sebelum upload. Setelah restart: (a) bila chain sudah memuat COMMIT valid → terapkan epoch `E'`, verifikasi grant + smoke test, kirim ack bila belum; (b) bila chain hanya memuat DRAFT → lanjutkan staging/ack/commit atau abort sesuai `expiresAt`; (c) bila journal tidak cocok dengan chain → chain menang. Private key `E'` disimpan terenkripsi di key store lokal sampai COMMITTED/ABORTED, lalu dihapus sesuai state.
- **Retire epoch lama:** lihat gerbang retensi §7.6. Envelope/key epoch lama tidak pernah dihapus sebelum COMMIT valid, gerbang kelengkapan, dan masa tenggang terpenuhi.
- **Server:** hanya menyimpan/menyajikan statement, envelope, grant, ack, dan inventory commitment; server tidak dapat memalsukan commit/ack/commitment atau mengaktifkan epoch tanpa statement commit bertanda tangan. Client menolak `epoch`/`keyVersion` yang tidak sesuai state chain.

### 7.5 Kelengkapan inventaris terautentikasi (F-17)

Detail format dan hash ada di `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3 dan §8.7. Ringkasan aturan:

1. **Inventaris milik client, bukan server.** Setiap perangkat menyimpan indeks inventaris terenkripsi lokal berisi semua resource key/backup key yang dibuat atau diverifikasi perangkat itu, dengan status `active`/`tombstoned`. Server hanya menyimpan/menyajikan envelope dan objek bertanda tangan; daftar envelope server adalah petunjuk pengambilan, bukan bukti keanggotaan.
2. **Commitment per perangkat.** Setelah setiap perubahan inventaris aktif (buat resource, rotasi K-RES, backup, versi yang dipertahankan, delete/tombstone), perangkat menerbitkan `TBD-INV-v1` baru dengan `inventorySeq + 1` dan `prevInventoryHash` = hash commitment sebelumnya. Rantai per perangkat mencegah server menyajikan commitment lama sebagai yang terbaru; dua commitment berbeda pada `inventorySeq` sama atau `prevInventoryHash` salah → commitment perangkat itu tidak dipercaya (fail-closed untuk rotasi yang merujuknya).
3. **Manifest terikat ke gabungan commitment.** DRAFT merujuk satu commitment terbaru per perangkat aktif. Manifest rotasi wajib memuat semua entri `active` dari gabungan commitment itu. Issuer tidak dapat memilih-milih commitment atau mengabaikan perangkat; perangkat yang tidak setuju dengan cakupan akan menolak memberikan ack.
4. **ACK membuktikan kelengkapan, bukan hanya grant.** Ack mengikat `inventorySeq`/`inventoryCommitmentHash` dan menyatakan `inventoryVerified` + `manifestCoversInventory`. Commit memuat `inventorySetHash`; commit tanpa itu tidak sah.
5. **Waiver tidak melemahkan kelengkapan.** Waiver hanya menghapus kewajiban ack/smoke test untuk perangkat offline tertentu; commitment terakhir perangkat itu tetap wajib dirujuk dan tercakup penuh di manifest. Perangkat tanpa commitment tersimpan → tidak dapat di-waive → DRAFT macet/pending (fail-closed, terlihat).
6. **Rekonsiliasi antar perangkat:** perangkat membandingkan `inventorySeq`/`inventoryCommitmentHash` perangkat lain dengan yang dirujuk DRAFT; commitment lebih baru yang belum dirujuk → perangkat menolak ACK dan meminta draft baru (DRAFT immutable; rotasi baru dengan `rotationNonce` baru). Konflik status untuk `keyId`/`keyVersion` yang sama antar commitment → fail-closed sampai ada commitment/statement korektif.
7. **Objek ditemukan setelah commit (recovery):** perangkat yang menemukan objek aktif yang tidak ada di manifest COMMIT (mis. dibuat offline dan belum pernah di-commit) memverifikasi/mendekripsi K-RES dari envelope lama atau `K-REC-PUB`, membuat envelope tipe 4 baru untuk epoch aktif + `K-REC-PUB`, menerbitkan `TBD-INV-v1` baru yang memuat objek itu, lalu menerbitkan statement `wrap-rotation-repair` yang merujuk `rotationId`, `epoch`, `manifestHash` lama, `repairManifestHash`, dan `addedEntries`. Repair divalidasi seperti statement tipe 8 biasa (issuer root/`key.rotate` aktif) dan tidak mengubah epoch. Bila K-RES tidak dapat dipulihkan, kegagalan dilaporkan jujur sebagai kehilangan data objek itu. Repair dan commitment tercatat di riwayat; server tidak dapat memalsukannya.
8. **Trade-off MVP:** snapshot penuh per commitment (sederhana, mudah diverifikasi, tanpa Merkle tree) dengan batas jumlah entri ADR; biaya storage/bandwidth tumbuh dengan jumlah resource × perangkat × perubahan inventaris; operasional bertambah satu kewajiban penerbitan commitment per perubahan. Keuntungan: server tidak dapat menghilangkan objek yang diketahui perangkat mana pun; residual: objek yang tidak pernah di-commit dan hanya diketahui perangkat offline baru terdeteksi saat perangkat itu online.

### 7.6 Gerbang retensi: kapan kunci/envelope lama boleh di-retire

Kunci privat, envelope, dan ciphertext epoch lama **tidak boleh** dihapus/di-retire (lokal maupun server) sebelum **semua** kondisi berikut terpenuhi:

1. `wrap-rotation-commit` valid dan sudah diterapkan pada state chain terverifikasi.
2. Manifest COMMIT mencakup seluruh commitment perangkat aktif yang dirujuk (kelengkapan F-17 terbukti, `inventorySetHash` cocok).
3. Masa tenggang retensi (ADR operasional, usulan default 7 hari) sudah lewat sejak COMMIT, sehingga objek/commitment terlambat masih dapat ditemukan dan dipulihkan.
4. Tidak ada `wrap-rotation-repair` pending atau konflik inventaris tak terselesaikan.
5. Setiap perangkat aktif telah mengirim ack pasca-commit atau tercakup waiver yang sah dengan commitment terverifikasi (waiver tidak menghapus syarat 2).

Sebelum kondisi terpenuhi, envelope epoch lama tetap disajikan dan dapat dibaca perangkat sah; status "retensi/pemulihan" ditampilkan jujur. Penghapusan dilakukan client/kebijakan yang merujuk state chain, bukan perintah server tanpa bukti. Pelanggaran kondisi ini adalah bug desain, bukan sekadar risiko operasional.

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
3. **`root-rotation` statement:** payload `{oldRootPub, newRootPub, recoveryBundleKeyId}` dalam statement tipe 8 ber-`directorySeq`/`prevHash` (format §8.2–§8.3), ditandatangani root lama; dipublikasikan. Client meminta pengguna memasukkan/membandingkan **root fingerprint baru** (dari sumber out-of-band: catatan/recovery file/percakapan dengan pemilik). Tanpa konfirmasi, client tetap memakai root lama dan menampilkan peringatan. Setelah dikonfirmasi, `rootPub` aktif di state lokal menjadi `newRootPub`; **tidak ada `account-genesis` baru** — genesis hanya seq 1. `initialWrapPub` tetap milik genesis; epoch wrapping yang ada tidak berubah oleh root rotation.
4. **Re-issue kepercayaan:** root baru menandatangani `device-cert` baru (root path) untuk perangkat bersih yang di-enroll ulang pada seq berikutnya; semua perangkat lain harus verifikasi ulang fingerprint root dan membuang certificate chain lama yang tidak dapat diverifikasi ke root baru. Revoke semua perangkat lama (termasuk yang tidak compromised) lalu enroll ulang dari perangkat bersih; rotasi recovery (`recovery-rotation`), rotasi K-ACC-WRAP epoch baru, dan rotasi semua K-RES + re-enkripsi konten (mengasumsikan root compromise berarti seluruh rantai kunci harus dianggap terekspos). Bila root lama compromised dan menerbitkan statement tandingan, perangkat mengikuti aturan konflik §12.4 (root equivocation → fail-closed sampai verifikasi fingerprint out-of-band).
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

## 12. Key directory, initial trust, dan resolusi konflik

### 12.1 Struktur, trust anchor, dan state lokal

- **Directory** = satu chain hash-linked per akun berisi signed statement tipe 8 (`account-genesis`, `device-cert`, `revocation`, `wrap-rotation`, `wrap-rotation-commit`, `wrap-rotation-abort`, `root-rotation`, `recovery-rotation`). Setiap statement membawa `directorySeq` (naik satu per statement) dan **`prevHash` di dalam canonical JSON payload yang ditandatangani issuer** (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.1–§8.5). Server hanya menyimpan/menyajikan byte statement; record `prevHash`/urutan milik server tidak dipercaya.
- **`statementHash`** = SHA-256 berdomain atas byte envelope tipe 8 lengkap (termasuk signature); `prevHash` statement N = `statementHash` statement N-1. Untuk seq 1 (genesis), `prevHash = BLAKE2b-256("TBD-STATEMENT-GENESIS-v1" || rootPub || ASCII(accountId))`.
- **Trust anchor** = root fingerprint yang dipin: `F = BLAKE2b-256("TBD-ROOT-FP-v1" || rootPub || accountId)`, ditampilkan sebagai grup angka/hex untuk perbandingan manusia. Perangkat menyimpan `rootPub` dan `rootFingerprint` sekaligus.
- **State lokal terverifikasi** (disimpan terenkripsi lokal, ikut backup terenkripsi): `{rootFingerprint, rootPub, lastSeq, lastHeadHash, knownDevices, revokedCertHashes, wrapEpoch, wrapPub, pendingRotation, supersededHashes, seenHashes}`. State hanya dimajukan lewat transaksi atomik setelah statement lolos seluruh pemeriksaan.
- **TOFU:** perangkat pertama mem-pin fingerprint root + head genesis yang dibuatnya. Perangkat berikutnya mem-pin root dari `account-genesis` **setelah** pengguna memverifikasi fingerprint out-of-band (perangkat pertama/catatan/recovery material). Bila pengguna melewati verifikasi, penggantian root/pubkey pada kontak pertama tidak terdeteksi — risiko TOFU yang diungkap.
- **Enrollment Path A:** SAS + root fingerprint ditampilkan di kedua perangkat dan dibandingkan pengguna; QR memindahkan public key + nonce + fingerprint tanpa kanal server. SAS mencegah MITM pada pertukaran request; root fingerprint mencegah server menyajikan root palsu.
- **Out-of-band verification:** tampilkan fingerprint root (dan fingerprint recovery) di Security Center; pengguna membandingkan dengan perangkat lain/catatan saat pairing, setelah rotasi root, atau saat ada peringatan.

### 12.2 F-13: verifikasi `prevHash` dan perilaku rantai

Client memverifikasi setiap statement terhadap **state lokal**, bukan terhadap metadata server, dengan urutan `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.4: parse ketat → signature atas byte diterima → canonical JSON + cross-check header↔payload → trust anchor → otorisasi issuer pada state sebelum statement → `directorySeq == lastSeq + 1` dan `prevHash == lastHeadHash` (genesis: anchor) → aturan tipe → hitung `statementHash` → update atomik.

**Perilaku:**

| Kondisi | Perilaku |
|---|---|
| Missing statement (gap/`prevHash` tak dikenal) | Tahan kemajuan; jangan terapkan statement setelah gap; state lokal tetap; minta statement hilang; fail-closed untuk trust baru/epoch baru/commit rotasi; baca konten yang sudah dipercaya tetap boleh. |
| Duplikat identik (`directorySeq` + `statementHash` sama) | Idempoten: abaikan. |
| Duplikat berbeda/konflik (`directorySeq` sama, hash berbeda) | Fail-closed sesuai §12.4; jangan terapkan salah satu; hanya root-signed `supersedes`/root-signed statement yang dapat menyelesaikan. |
| Rollback (head lebih pendek atau hash berbeda pada seq ≤ `lastSeq`) | Tolak; jangan turunkan state; jangan hapus state lokal; anggap split-view/fork sampai terbukti sebaliknya. |
| Fork (dua rantai valid dari prefix sama) | Fail-closed; bekukan kemajuan; peringatan keamanan; root-signed `supersedes` atau verifikasi out-of-band/recovery. |

### 12.3 F-14: publikasi dan verifikasi public key wrapping awal

Dipilih **Pendekatan A**: `initialWrapEpoch = 1`, `initialWrapKeyId = K-ACC-WRAP-PUB:1`, dan `initialWrapPub` (X25519 public key 32 byte) berada di `account-genesis` yang ditandatangani K-ACC-ROOT.

| Pertanyaan | Jawaban desain |
|---|---|
| Cara perangkat pertama menerbitkan | Saat setup, perangkat 1 membuat `K-ACC-WRAP-1`; menandatangani `account-genesis` (seq 1) berisi `rootPub`, `recoveryPub`, `initialWrapEpoch`, `initialWrapKeyId`, `initialWrapPub`; menyimpan `initialWrapPub` sebagai `wrapPub` state; mem-pin fingerprint root + `statementHash` genesis. Server hanya menerima statement bertanda tangan. |
| Cara perangkat kedua memverifikasi | Path A: memverifikasi genesis dengan `rootPub` yang fingerprint-nya cocok dengan SAS/out-of-band; memeriksa `directorySeq = 1`, `prevHash = genesis anchor`, `initialWrapEpoch = 1`, `initialWrapKeyId`; membuka `device-key grant` epoch 1 lalu memeriksa `crypto_scalarmult_base(private key hasil unwrap) == initialWrapPub`; envelope K-RES epoch 1 hanya diterima bila epoch/pub cocok state. Ketidakcocokan → tolak grant. Path B: recovery material → buka root bundle → verifikasi root fingerprint yang dimasukkan pengguna → verifikasi genesis yang sama sebelum memakai/menerbitkan epoch baru. |
| Cara collaborator memperoleh public key akun lain | Collaborator membaca chain akun tersebut (dari directory server) dan memverifikasi: fingerprint root akun cocok dengan yang diverifikasi out-of-band/QR/kanal terautentikasi, genesis valid, chain berurutan sampai head, tidak ada konflik/rollback. `wrapPub` aktif = `initialWrapPub` bila belum ada `wrap-rotation-commit`, atau `newPub` commit terakhir yang berantai dari epoch 1. Envelope hanya dibuat ke `wrapPub` itu. Bila fingerprint tidak dapat diverifikasi, client tidak membungkus/mempercayai key (fail-closed, error terlihat). |
| Binding ke account identity | `initialWrapPub` berada dalam statement yang sama dengan `rootPub` dan ditandatangani root; hash statement (termasuk `prevHash` anchor) dirantai ke fingerprint root; setiap epoch berikutnya ditandatangani issuer ber-capability `key.rotate` dan `oldPub` harus sama dengan public key aktif sebelumnya. |
| Hubungan dengan rotasi berikutnya | Epoch 1 hanya dari genesis. Rotasi wajib `newEpoch = oldEpoch + 1`, `oldPub = wrapPub` aktif (epoch 1 = `initialWrapPub`), tidak boleh melompat/ mundur; `wrap-rotation-commit` mengubah `wrapPub` aktif ke `newPub`. `initialWrapPub` tetap tersimpan di genesis sebagai awal rantai. |
| Mencegah server mengganti public key awal | Mengubah `initialWrapPub` (atau field genesis lain) menggagalkan signature root dan mengubah `statementHash` genesis → mismatch dengan head yang dipin (seq 1). Server yang menyajikan genesis berbeda = konflik seq 1 → fail-closed. Server hanya dapat menahan genesis (DoS), tidak dapat mengganti tanpa terdeteksi. |

### 12.4 F-16: matriks resolusi konflik deterministik

Sebelum menerapkan resolusi, client menilai **enam hal terpisah**:

| Pemeriksaan | Menjawab | Gagal → |
|---|---|---|
| **Signature validity** | Apakah byte ditandatangani issuer yang dirujuk? | Tolak statement; tidak ada perubahan state. |
| **Issuer authorization** | Apakah issuer berwenang **pada state sebelum statement** (root chain, capability, `delegationDepth`, cert belum revoked)? | Tolak statement; signature valid tidak cukup. |
| **Statement ordering** | Apakah `directorySeq`/`prevHash` menyambung ke state terverifikasi? | Gap → tahan; rollback/fork → fail-closed. |
| **Revocation effective time** | Apakah cert/device sudah revoked pada posisi statement? | Statement setelah revocation oleh issuer tidak sah; revocation ke depan, tidak retroaktif. |
| **Trust anchor validity** | Apakah rootPub cocok dengan fingerprint yang dipin/terkonfirmasi out-of-band? | Tolak; `root-rotation` tanpa konfirmasi fingerprint tidak diterapkan. |
| **Split-view detection** | Apakah pandangan server cocok dengan head perangkat lain? | Selisih head → alarm split-view/fork; fail-closed untuk trust/rotasi baru sampai rekonsiliasi. |

**Aturan per kasus:**

| # | Kasus | Aturan deterministik | Jika tidak dapat diselesaikan |
|---|---|---|---|
| 1 | Dua device mengeluarkan statement dengan sequence sama | Byte identik → duplikat diabaikan. Berbeda: **root-signed menang** atas delegated bila `prevHash` = hash seq-1 canonical (delegated ditolak, peringatan; chain kanonik mengikuti cabang root-signed). Dua-duanya delegated → tidak ada yang diterapkan pada seq itu; chain berhenti di seq sebelumnya. Dua-duanya root-signed berbeda → root equivocation. Aturan canonical chain lengkap: `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.6. | Dua delegated berbeda → **fail-closed** sampai ada statement root-signed pada **seq yang sama** dengan `prevHash` = hash seq-1 canonical dan `supersedes` memuat hash kandidat bentrok. Dua root-signed berbeda → fail-closed sampai verifikasi fingerprint out-of-band/recovery/`root-rotation` terkonfirmasi. Statement pada seq berikutnya tidak menyelesaikan fork struktural di seq lebih awal. |
| 2 | Dua device mengeluarkan revocation yang bertentangan | Revocation mengikat `deviceCertHash` + `deviceId`, berlaku ke depan mulai posisinya; dua revocation untuk cert yang sama = idempoten (keduanya me-revoke). Revocation vs `device-cert` untuk `deviceId` sama: cert sebelum revocation → revoked; cert setelah revocation hanya sah bila issuer berwenang, memakai key perangkat baru, dan memicu notifikasi pengguna; revocation delegated tidak membatalkan revocation root-signed. A dan B saling me-revoke pada seq sama → keduanya ditolak sebagai konflik; kedua perangkat dianggap tidak dipercaya/suspended. | Konflik revocation pada seq sama → **fail-closed** untuk perangkat yang disengketakan; root-signed `revocation`/`supersedes` dari recovery menjadi pemutus. |
| 3 | Device issuer dicabut setelah menerbitkan statement | Otorisasi dinilai pada posisi statement: bila issuer sah pada state sebelum seq statement, statement **tetap valid** (riwayat tidak di-rollback); bila seq statement ≥ seq revocation (atau konflik seq) → statement tidak sah. DRAFT/commit rotasi dari issuer yang sudah revoked sebelum commit **tidak sah**; harus abort + draft baru dengan keypair epoch baru oleh issuer sah. Rotasi yang sudah COMMITTED tetap berlaku kecuali disupersede root-signed. | Statement/rotasi dari issuer revoked → ditolak; pemulihan lewat root-signed (`revocation`/`supersedes`/rotasi korektif) + recovery. |
| 4 | Server menahan statement yang valid | Gap terdeteksi (`directorySeq` melompat/`prevHash` tak dikenal). Client tidak maju, tidak menerapkan statement setelah gap, meminta statement hilang, membandingkan head dengan perangkat lain; state lama tetap untuk baca konten yang sudah dipercaya; tidak ada trust baru/commit rotasi/epoch baru. | Bila server terus menahan → **fail-closed** untuk operasi baru (availability/DoS, bukan pemalsuan); enrollment perangkat baru gagal tanpa rantai lengkap/out-of-band; pengguna dapat pindah kanal/QR atau recovery. |
| 5 | Server menyajikan directory berbeda ke perangkat berbeda | Perbandingan head `{lastSeq, lastHeadHash, rootFingerprint}` lewat SAS/QR/kanal terautentikasi; deteksi rollback/fork dari respons server terhadap state lokal; setiap perubahan tak terduga memicu notifikasi. | Tidak terdeteksi penuh tanpa key transparency. Bila terdeteksi → **fail-closed** untuk trust/rotasi/tulis baru sampai rekonsiliasi out-of-band; key transparency tetap rencana. |
| 6 | Root-signed statement bertentangan dengan delegated-device statement | Pada seq sama: root-signed menang (menggantikan kandidat delegated; §12.7). Root-signed dengan `supersedes` di seq berikutnya pada canonical chain membatalkan efek statement delegated yang sudah diterima sebagai **lapisan semantik** tanpa menulis ulang chain: replay ulang dari genesis, state dibangun ulang, dependen (cert turunan, rotasi, statement yang bergantung pada kandidat yang disupersede) diinvalidasi, envelope/kunci tetap disimpan sampai re-wrap, peringatan ditampilkan. Root-signed tanpa `supersedes` di seq berikutnya berlaku normal. | Dua root-signed berbeda (root equivocation) → **fail-closed**; konfirmasi fingerprint out-of-band + recovery/root rotation. |
| 7 | Perangkat kembali online dengan state lokal tertinggal | Bila rantai server memperpanjang state lokal (`prevHash` setiap langkah cocok dengan head lokal) → terapkan berurutan, tangani notifikasi perubahan. Bila divergensi pada/di bawah head lokal → rollback/fork ditolak, state lokal dipertahankan. DRAFT rotasi yang tertinggal: lihat §7.4 (grant, smoke test, ack; envelope epoch lama yang sempat dibuat ditandai perlu re-wrap, data lokal tidak hilang). | Gap tak terisi → tahan; divergensi → **fail-closed** untuk trust/rotasi baru; re-wrap konten baru di epoch aktif (bukan silent data loss). |
| 8 | Perangkat baru belum mempunyai trusted directory checkpoint | Bootstrap wajib dengan fingerprint yang diverifikasi out-of-band (Path A SAS/QR dari perangkat sah, atau Path B recovery material/catatan): unduh chain lengkap, verifikasi genesis (`rootPub` cocok fingerprint, `prevHash` = genesis anchor), jalankan verifikasi §8.4 untuk setiap statement, pin `{rootFingerprint, rootPub, lastSeq, lastHeadHash}`. Tanpa verifikasi fingerprint → hanya TOFU dengan risiko yang diungkap; jangan menerima signing/wrapping key dari server tanpa verifikasi. | Fingerprint tidak cocok/chain tidak valid/konflik → **fail-closed**; perangkat tidak boleh memakai key, membungkus envelope, atau melakukan enrollment sampai verifikasi selesai. |

### 12.5 Klasifikasi hasil

- **Valid dan terotorisasi pada posisi chain yang benar** → terapkan (dengan notifikasi untuk perubahan perangkat/rotasi).
- **Signature valid tetapi issuer tidak berwenang, tercabut, atau melanggar capability/epoch** → tolak; signature valid tidak otomatis berarti statement diterima.
- **Tidak dapat dipastikan (gap, konflik tak terselesaikan, root equivocation, split-view terdeteksi, anchor tidak cocok)** → **fail-closed**: jangan ubah trust/epoch/commit, jangan pakai key baru, tampilkan status error jujur, pertahankan data/kunci lama yang sudah dipercaya, minta verifikasi out-of-band atau recovery.

### 12.6 Jaminan vs mitigasi (jujur)

| Properti | Status di desain MVP | Catatan |
|---|---|---|
| Server tidak dapat mengubah `prevHash`, urutan, atau payload statement tanpa terdeteksi | **Jaminan desain** (F-13): `prevHash` + `directorySeq` + `statementType` + `issuerKeyId` + payload ada di canonical JSON yang ditandatangani; `statementHash` berantai; state lokal memverifikasi | Bergantung pada integritas client; server tetap dapat menahan statement (gap) → fail-closed/availability |
| Server tidak dapat mengganti public key wrapping awal atau public key perangkat yang sudah dipin tanpa terdeteksi | **Jaminan desain** (F-14): `initialWrapPub` di genesis bertanda tangan root, terikat fingerprint + head; perubahan memutus signature/hash chain; perangkat baru/colaborator memverifikasi rantai | Server dapat menolak melayani (DoS); pengguna yang melewati verifikasi fingerprint tetap rentan TOFU |
| Server tidak dapat memalsukan commit/ack rotasi atau mengaktifkan epoch tanpa statement sah | **Jaminan desain** (F-15): `wrap-rotation-commit` dan ack bertanda tangan; manifest/ack set terikat; client menolak epoch di luar chain | Bergantung pada client yang jujur; server dapat menahan grant/ack (DRAFT macet) → terlihat, tidak menghapus data |
| Resolusi konflik directory deterministik dan fail-closed | **Jaminan desain** (F-16): urutan pemeriksaan tetap, root-signed supersede, konflik tak terselesaikan fail-closed | Split-view tanpa perbandingan head tidak terdeteksi; key transparency hanya rencana |
| Kelengkapan inventaris rotasi tidak dapat dikurangi oleh server yang menghilangkan objek | **Jaminan desain** (F-17): manifest = gabungan commitment bertanda tangan perangkat aktif; commit tanpa kelengkapan/`inventorySetHash` ditolak; waiver tidak mengurangi cakupan; repair untuk objek terlambat; kunci/envelope lama tidak di-retire sebelum gerbang retensi | Objek yang dibuat perangkat offline dan belum pernah di-commit hanya terdeteksi saat perangkat online; server dapat menahan commitment (DoS → fail-closed, terlihat) |
| Supersession atas chain immutable deterministik | **Jaminan desain** (F-18): chain tidak ditulis ulang; canonical chain selection + closure + replay genesis; dependen diinvalidasi; perangkat mencapai state sama dari chain sama | Root equivocation hanya diputus verifikasi out-of-band/recovery; split-view tetap terbatas seperti T-44 |
| Rollback directory ke state lama | **Jaminan desain** (sequence + `prevHash` chain + state lokal) selama state lokal tidak dihapus/di-rollback bersama; perangkat baru tanpa pinned checkpoint rentan TOFU | Backup state lokal perlu integritas |
| Verifikasi identitas pertama kali | **TOFU + verifikasi out-of-band (SAS/fingerprint)**; bukan jaminan absolut bila pengguna melewati verifikasi | Enrollment pertama sebelum ada perangkat lain rentan MITM bila recovery dikirim lewat server tanpa fingerprint check |
| Server split-view (head berbeda ke perangkat berbeda) | **Tidak terdeteksi penuh**; hanya mitigasi perbandingan head antar perangkat + out-of-band | Key transparency log (Merkle append-only, inclusion/consistency proof) adalah **rencana**, bukan bagian MVP/klaim saat ini |
| Server tidak dapat membaca konten/kunci | Jaminan desain (E2EE); belum diimplementasikan/diuji | Bergantung pada seluruh konstruksi, envelope, dan review independen |
| Client menerima key directory yang benar saat pertama kali install di perangkat baru | Mitigasi: root fingerprint dari recovery material/catatan; jika server menyajikan root palsu dan pengguna tidak membandingkan → tidak terdeteksi | TOFU residual |

### 12.7 F-18: supersession semantik di atas chain immutable

Aturan byte-level dan algoritma ada di `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.6. Ringkasan keputusan desain:

1. **Chain adalah riwayat immutable.** `directorySeq`, `prevHash`, `statementHash`, dan seluruh byte envelope tidak pernah ditulis ulang/dihapus. Supersession tidak mengubah `prevHash` atau hash statement lama; ia hanya menandai statement target **tidak efektif secara semantik**.
2. **`supersedes` adalah semantik, bukan integritas chain.** `supersedes` hanya boleh diisi root-signed, urut naik, unik. Target harus ada di prefix canonical chain (atau kandidat konkuren pada seq yang sama untuk statement pengganti). `account-genesis`/`root-rotation` tidak dapat disupersede. Target tak dikenal → statement ditandai tidak valid, tidak diterapkan.
3. **Canonical chain selection:** bandingkan kandidat chain yang masing-masing terverifikasi utuh dari genesis; pada seq pertama yang berbeda, root-signed mengalahkan delegated; dua delegated berbeda → belum ada canonical statement (hanya root-signed pada seq itu yang dapat menggantikan); dua root-signed berbeda → root equivocation fail-closed.
4. **Replay deterministik:** supersession closure dihitung dari statement root-signed efektif (fixed point; tanpa siklus karena target selalu lebih awal/hash konkuren); statement dalam closure beserta dependennya dilewati; `Replay(canonicalChain)` dimulai dari genesis dan menerapkan statement efektif dalam urutan sequence dengan aturan otorisasi/tipe normal pada state yang dihitung ulang. Fungsi murni dari byte chain + fingerprint terpin → semua perangkat mencapai state semantik yang sama.
5. **Dependen yang diinvalidasi:** statement yang diterbitkan perangkat yang cert-nya disupersede (termasuk rantai delegasi turunan), rotasi (`wrap-rotation`/`-commit`/`-repair`) yang bergantung pada kunci/epoch/cert yang diinvalidasi, dan `revocation` atas cert yang disupersede (no-op semantik). `wrap-rotation-commit` yang diinvalidasi mengembalikan epoch aktif ke state hasil replay; kunci/envelope yang sudah dibuat ditandai perlu re-wrap ke epoch efektif dan tidak dihapus sebelum re-wrap/gerbang retensi.
6. **Revocation vs supersession:** revocation ke depan mulai posisi statement; statement issuer sebelum revocation tetap sah secara historis. Supersession root-signed menghapus efektivitas statement target dan dependennya secara semantik terlepas dari posisi, tanpa menghapus riwayat.
7. **Perangkat yang sudah menerima statement tersupersede:** pertahankan chain lokal (termasuk cabang lama sebagai bukti), hitung ulang closure + replay, ganti state terverifikasi secara atomik, batalkan efek turunan, tandai envelope epoch terdampak perlu re-wrap, tampilkan peringatan. Sequence tidak diputus; chain tetap berurutan sesuai canonical chain.
8. **Sequence sama:** statement identik → duplikat; delegated vs root-signed → root-signed canonical dan cabang delegated diganti setelah verifikasi utuh dari genesis; dua delegated berbeda → fail-closed sampai root-signed di seq itu dengan `supersedes`; dua root-signed berbeda → fail-closed; root-signed berikutnya dengan `supersedes` menyelesaikan konflik semantik pada canonical chain, bukan fork struktural.
9. **Fail-closed:** bila canonical chain atau closure tidak dapat ditentukan dari bukti terautentikasi (root equivocation, delegated conflict tanpa supersede, target supersedes tak dikenal, gap), client tidak menerapkan perubahan trust/rotasi dan meminta verifikasi out-of-band/recovery.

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

1. Stage 03A Revision 3 (dokumen ini + empat dokumen keamanan lain + prompt stage) selesai dan di-commit (base `ae68c72`, 2026-12-19).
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
- Nilai default `expiresAt` DRAFT rotasi, batas ukuran manifest/daftar grant, kebijakan `offlineWaivers` (revisi 3: waiver eksplisit pengguna, tercatat di commit bertanda tangan, tidak pernah melemahkan kelengkapan inventaris), dan apakah chain global per akun cukup untuk MVP.
- Ukuran maksimum snapshot `TBD-INV-v1` dan frekuensi penerbitan commitment (setiap perubahan vs batching); apakah snapshot penuh cukup untuk MVP atau perlu Merkle tree/delta.
- Masa tenggang retensi envelope epoch lama sebelum retire dan periode deteksi objek terlambat (yang membatasi jendela `wrap-rotation-repair`).
- Batas panjang array `supersedes`, apakah `supersedes` boleh menyasar `revocation`, dan apakah kedalaman invalidasi dependen perlu dibatasi.
- Test vector silang libsodium ↔ noble untuk canonical JSON statement, `statementHash`, manifest hash, ack hash, inventory commitment hash, dan `inventorySetHash`.

## 18. Status dan bukti

- Stage 03A Revision 3 hanya dokumentasi/analisis. Tidak ada kriptografi, dependency, schema, auth, atau IndexedDB yang diubah; tidak ada secret/plaintext key yang tersimpan.
- Belum diimplementasikan/diuji: SEC-04..SEC-09, SEC-18, SEC-19 dan seluruh multi-device/recovery/rotation/delegation/directory tests. Status: **Design Ready for Independent Review**; bukan Stage 03 acceptance, bukan E2EE Verified.
