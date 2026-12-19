# Independent Security Review Plan — Stage 03A (E2EE Design and Security Readiness)

**Status:** Design Ready for Independent Review — rencana ini belum dijalankan. Tidak ada reviewer yang dihubungi, tidak ada akun dibuat, tidak ada engagement disepakati, dan tidak ada source code privat yang dikirim. AI self-review bukan independent review.
**Date:** 2026-12-19
**Revision:** Revision 4 (2026-12-19), base commit `5c20290d0ef6298b3ac586926f8c959a41b3bcf8`; scope design review diperluas untuk kesegaran inventaris rotasi dan retensi aman offline (lima properti kesegaran, freeze checkpoint pasca-DRAFT, waiver `retention-constrained`, `wrap-rotation-retire` `reconciled`/`user-forced`, cleanup biasa vs security retirement) serta pemulihan canonical suffix setelah supersession same-sequence (`reissues`, klasifikasi orphan, otoritas issue ulang, replay) — F-19..F-20. Revision 3 (base `ae68c7269bc3a896dfbd6856c5d8435c55fdf49b`) memperluas scope untuk kelengkapan inventaris rotasi terautentikasi (`TBD-INV-v1`, `inventorySetHash`, waiver, `wrap-rotation-repair`, gerbang retensi) dan supersession semantik atas chain immutable (F-17..F-18). Revision 2 (base `78716bd661cfc6107a12e099e7bea1e98749c1e4`) memperluas scope untuk `prevHash` di signed statement, publikasi `initialWrapPub`, state machine rotasi/commit/ack, dan resolusi konflik directory (F-13..F-16). Revision 1 (base `b218e073e032479860989e7e9066c86026312ce2`) memperluas scope untuk identitas root/device delegation, konstruksi wrapping ber-AAD, rotasi K-ACC-WRAP epoch, lost vs compromised device, dan key directory/initial trust.
**Base commit desain awal:** `0bdff5b0dbeb9d289f879d8e9defe259d6049f53`
**Related:** ADR-0007, PRD §18/§25, Technical Architecture §15, Security Test Plan, Acceptance Criteria, `THREAT_MODEL.md`, `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md`, `KEY_LIFECYCLE_DESIGN.md`, `METADATA_INVENTORY.md`.

## 1. Tujuan dan timing gate

Independent review membuktikan bahwa desain dan implementasi E2EE diperiksa oleh pihak yang tidak sekaligus mendesain/menulisnya. Timing:

1. **Design review (gate Stage 03A → 03B):** review atas dokumen desain Stage 03A Revision 4 (threat model, protokol kriptografi, key lifecycle, metadata inventory, consent boundary, PWA/XSS/CSP, storage modes) beserta usulan ADR-0001/0002/0004 yang diturunkan dari dokumen tersebut. **Urutan baku:** (a) dokumen revisi 4 di-commit; (b) reviewer independen memeriksa desain dan usulan ADR; (c) maintainer/AI menangani temuan desain; (d) **ADR kriptografi difinalisasi** setelah temuan ditangani dan dikonfirmasi reviewer (bila perbaikan mengubah protokol, reviewer melakukan review lanjutan); (e) gate Stage 03B terbuka. Stage 03B **tidak dimulai** sebelum design review selesai, temuan Blocker/Critical/High desain ditutup atau diterima tertulis oleh reviewer, dan ADR final disetujui.
2. **Implementation review (gate Stage 03B acceptance dan Stage 04):** review atas kode implementasi, pengujian, bukti ciphertext/log/backup, multi-device/recovery/revocation, sebelum klaim E2EE atau langkah ke sync/collaboration.
3. Review dapat bertahap (desain lalu implementasi); laporan tahap 1 tidak menggantikan tahap 2.

Gate acceptance:
- Laporan review tertulis, bertanggal, berversi, menyebut commit/versi dokumen yang direview.
- Tidak ada temuan **Critical/Blocker** yang terbuka; temuan **High** harus ditutup atau diterima risiko oleh Owner dengan bukti mitigasi (Stage 03B acceptance mensyaratkan tidak ada blocker yang belum terselesaikan — Security Test Plan).
- Remediation dan retest terdokumentasi; reviewer menyatakan cakupan yang direview dan yang tidak direview.
- Tidak ada klaim "E2EE Verified" atau "Implementation Accepted" di Stage 03A. Stage 03A hanya dapat berstatus **Design Ready for Independent Review**.

## 2. Kualifikasi reviewer dan definisi independensi

**Independensi (wajib):**
- Tidak menulis, merancang, atau ikut membuat kode/ADR/protokol kriptografi yang direview.
- Tidak dikendalikan atau merupakan AI/coding agent yang sama dengan yang membuat desain/kode; review berbasis prompt AI tidak dihitung.
- Tidak memiliki konflik kepentingan finansial/pribadi dengan proyek/maintainer; jika biaya/funding ada, sumber dan pengaruhnya diungkap.
- Review dilakukan manusia (individu/anggota tim) dengan identitas dan rekam jejak yang dapat diverifikasi; boleh didukung tooling/otomasi, tetapi analisis dan kesimpulan ditandatangani penanggung jawab manusia.
- Boleh berasal dari komunitas open-source/security research/academic clinic dengan pengawasan, tetapi kualifikasi harus sesuai ruang lingkup; review "informal" atau pertukaran Stack Exchange dicatat sebagai masukan, **bukan** audit formal.

**Kualifikasi teknis minimum:**
- Pengalaman kriptografi terapan/E2EE dan keamanan aplikasi web (client-side crypto, key management, AEAD/protocol composition).
- Kemampuan menilai JavaScript/TypeScript, WASM/artifact, browser storage/IndexedDB, CSP/XSS, PWA/service worker, dan supply chain.
- Kemampuan menguji secara manual: traffic/log/storage inspection, tamper/wrong-key, multi-device, recovery, revocation/rotation, dan review API authorization.
- Untuk review implementasi: akses ke repository/build/test; setuju tidak mengekspos secrets/data pengguna; memahami batas Rp0 dan tidak mengklaim sertifikasi formal tanpa prosesnya.

## 3. Scope review desain (Stage 03A)

Wajib:
- Threat model (`THREAT_MODEL.md`): kelengkapan aset, trust boundary, ancaman wajib, severity/residual risk, verification mapping.
- Protokol kriptografi (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md`): pilihan library dan auditnya, konstruksi wrapping X25519 → HKDF-SHA-256 → XChaCha20-Poly1305 ber-AAD + signature Ed25519 (bukti API libsodium yang dipakai), larangan `crypto_box`/sealed box untuk objek ber-AAD, tabel KDF per jalur, nonce/randomness, layout envelope v1 byte-level dan AAD, signature domain/statement, envelope versioning, algorithm agility, key separation, failure-safe decryption, serta jawaban atas temuan audit F-01..F-18 (§0/§0a/§0b). Termasuk revisi 2: kanonikalisasi statement byte-level, `prevHash` di dalam payload bertanda tangan, genesis anchor, `statementHash`, `initialWrapPub` di `account-genesis`, format DRAFT/commit/abort dan objek ack, manifest hash, serta perilaku gap/duplikat/konflik/rollback/fork. Termasuk revisi 3: inventory commitment `TBD-INV-v1` (`inventorySeq`/`prevInventoryHash`/`inventoryRoot`/entri), `inventorySetHash`, `wrap-rotation-repair`, semantik supersession (`supersedes` sebagai lapisan semantik, canonical chain selection, supersession closure, replay genesis, invalidasi dependen, matriks sequence sama), dan aturan gerbang retensi. Termasuk revisi 4: lima properti kesegaran yang dibedakan, freeze checkpoint pasca-DRAFT (`inventorySeq`/rantai/`directorySeq >= DRAFTSeq` diikat ACK), `inventorySetHash` atas himpunan efektif, waiver offline `retention-constrained`, `wrap-rotation-retire` (`reconciled`/`user-forced`), cleanup biasa vs security-driven retirement, prosedur reconnect/inventory/repair, kepemilikan inventaris per asal, eligibilitas sync/rotasi; serta pemulihan canonical suffix (canonical prefix, orphaned suffix, semantically superseded, klasifikasi `reissuable`/`invalid-dependent`/`no-op`/`conflicting`, field `reissues`, seq/`prevHash` baru, otoritas + konfirmasi, replay, persist atomik, withholding/split-view, fail-closed).
- Key lifecycle (`KEY_LIFECYCLE_DESIGN.md`): pemisahan K-ACC-ROOT (tidak di perangkat kerja), K-DEV-SIGN/K-DEV-ENC, device certificate + delegation capability, K-ACC-WRAP-<epoch> berversi, K-REC-X/K-REC-S, enrollment Path A (SAS/QR + fingerprint) dan Path B (recovery), wrapping, recovery key, lost device vs compromised device, lima jenis revocation/rotation, state machine rotasi `IDLE → DRAFT → COMMITTED`/`ABORTED` dengan syarat commit lengkap + ack bertanda tangan + kelengkapan inventaris terautentikasi + rotation checkpoint segar + offline waiver yang tidak melemahkan kelengkapan dan hanya commit `retention-constrained`, gerbang retensi `wrap-rotation-retire` (`reconciled`/`user-forced`), prosedur reconnect/repair, pemulihan canonical suffix + `reissues`, rotasi root, collaborator revocation, history policy, key directory/initial trust (TOFU, out-of-band, `prevHash` + state lokal, matriks resolusi konflik 8 kasus, supersession semantik deterministik, batas split-view), backup/restore, password reset vs recovery, migration, destruction/retention, pencegahan akses Owner/Admin, konsekuensi kehilangan recovery.
- Pemetaan acceptance criteria dan security test (PRD-E2EE-01..04, PRD-SEC-01, PRD-REC-01, SEC-01..09, SEC-18/19) termasuk test tambahan untuk delegation, key directory, rotasi, dan wrapping.
- Konsistensi urutan review → perbaikan → finalisasi ADR → Stage 03B.
- Metadata inventory (`METADATA_INVENTORY.md`): kelengkapan, plaintext/ciphertext, akses, retensi, minimisasi/obfuscation, batas U/M/O.
- Boundary AI consent, collaboration key distribution, encrypted workspace storage, server ciphertext-only boundary, backup encryption.
- PWA/service-worker update trust, XSS/CSP, local encryption/unlock, device compromise disclosure.
- Kesesuaian dengan Modular Monolith, Service Abstraction/Adapter, PRD dan Technical Architecture.

## 4. Scope review implementasi (Stage 03B dan seterusnya)

Wajib (minimal):
- Source `CryptoProvider` dan pemakaiannya di seluruh jalur konten (Notepad, Code Editor, workspace/files/attachments, AI history, collaboration, backup/version).
- Envelope parser/kanonisasi AAD, versioning, suite whitelist; tidak ada jalur plaintext ke server/provider pada storage/sync normal.
- Key store lokal: pembuatan kunci, wrapping, unlock/lock, penyimpanan, penghapusan; tidak ada secret di localStorage/URL/log.
- Enrollment/multi-device/SAS, device certificate/key directory, recovery export/restore, revoke/rotation, history/key association.
- Integrasi API: endpoint hanya menerima ciphertext/envelope/metadata minimum; authorization setiap operasi.
- Lexical XSS/CSP, sanitasi editor/import/export/print, service worker/PWA (saat tersedia).
- AI consent boundary dan BYOK isolation (saat Stage 07 diimplementasikan).
- Bukti pengujian: SEC-01..SEC-25 sesuai tahap, storage/network/log/backup/provider inspection, recovery/multi-device/tamper tests.

## 5. Evidence yang wajib diserahkan

1. Laporan tertulis: reviewer/afiliasi, tanggal, versi/commit yang direview, metodologi, cakupan, di luar cakupan, temuan ber-ID, severity, bukti/langkah reproduksi, rekomendasi, status.
2. Daftar temuan + status remediation (Open/Fixed/Retest/Not reproduced/Risk accepted by Owner) dengan commit perbaikan dan retest.
3. Bukti teknis: hasil pengujian, screenshot/log teredaksi tanpa data sensitif, hash/commit, deskripsi lingkungan (browser/OS/build).
4. Pernyataan independensi dan konflik kepentingan.
5. Pernyataan cakupan: apa yang tidak diverifikasi (mis. provider live test, browser tertentu, hardware key) dan tidak boleh diklaim.
6. Untuk design review: persetujuan/rekomendasi tertulis untuk lanjut ke Stage 03B atau daftar revisi wajib.
7. Untuk finalisasi ADR: persetujuan tertulis atas ADR-0001/0002/0004 final (library, suite 1, layout envelope v1, hierarki/kewenangan kunci, rotasi, parameter Argon2id, batas key directory) beserta commit/dokumen yang direview; perubahan setelah persetujuan memicu review lanjutan.

## 6. Klasifikasi severity dan penanganan

| Severity | Definisi | Contoh | Aturan penutupan |
|---|---|---|---|
| Critical | Mematahkan jaminan E2EE/kehilangan data permanen/kebocoran kunci atau plaintext massal | Plaintext key/content ke server; recovery backdoor; AEAD tanpa autentikasi; bypass consent massal | Stop kerja; perbaiki + retest wajib; tidak boleh diterima untuk acceptance |
| High | Akses tidak sah/kehilangan data signifikan/bypass kontrol pada kondisi realistis | XSS dengan CSP lemah + akses key; salah AAD/versioning; revoke tidak memblokir akses baru; device enrollment tanpa verifikasi | Wajib diperbaiki sebelum acceptance; jika tidak dapat diperbaiki, eskalasi Owner + mitigasi tertulis |
| Medium | Dampak terbatas/butuh kondisi khusus/metadata signifikan | Metadata berlebih; UX recovery membingungkan; rate limit kurang | Perbaiki terjadwal atau risk acceptance terdokumentasi; retest pada milestone |
| Low | Dampak kecil/defense-in-depth | Pesan error terlalu detail; dokumentasi tidak akurat | Perbaiki atau catat; tidak memblokir |
| Informational | Saran/praktik terbaik | Peningkatan dokumentasi/tooling | Catat; tidak memblokir |

Setiap temuan harus memiliki bukti; reviewer tidak boleh mengklaim temuan tanpa langkah reproduksi. "Risk accepted" hanya oleh Owner (atau delegasi tertulis) dengan alasan dan batas waktu.

## 7. Remediation dan retest

- Maintainer/AI agent memperbaiki temuan di branch kerja; commit merujuk ID temuan; tidak boleh melonggarkan acceptance criteria atau test untuk menutupi temuan.
- Reviewer (atau reviewer lain yang independen) melakukan retest pada commit perbaikan; hasil dicatat.
- jika perbaikan mengubah desain/protokol, design review diperbarui sebelum implementasi lanjut.
- Laporan akhir menyimpan temuan asli, fix, dan status retest; tidak menghapus riwayat.

## 8. Kandidat reviewer independen (riset dokumentasi; tidak ada yang dihubungi)

Prioritas opsi gratis sesuai kebijakan Rp0; verifikasi status dilakukan dari halaman resmi pada 2026-12-19. Semua entri di bawah **belum dihubungi, belum diverifikasi kelayakan untuk proyek ini, dan bukan komitmen**. Jangan mengirim source code privat/secrets sebelum perjanjian dan kebutuhan jelas.

| Kandidat | Penawaran & biaya | Relevansi/kelayakan | Status verifikasi | Catatan |
|---|---|---|---|---|
| **Open Technology Fund (OTF) Security Lab** ([program](https://www.opentech.fund/labs/security-lab/), [apply](https://apply.opentech.fund/security-lab/)) | Audit keamanan independen gratis untuk proyek yang memenuhi syarat (code/architecture/cryptographic design review) | Kuat **jika** proyek relevan dengan kebebasan internet/pengguna berisiko; bukan audit umum untuk semua open source | Halaman resmi diverifikasi menawarkan program + formulir aplikasi | Paling relevan secara gratis jika misi/threat model memenuhi; kelayakan belum dipastikan |
| **Trail of Bits / OpenAI — Patch the Planet** ([program](https://trailofbits.com/patch-the-planet)) | Satu minggu security engineering oleh Trail of Bits untuk maintainer terpilih; bukan laporan audit formal menyeluruh; biaya tidak dinyatakan | Relevan untuk stack TS/crypto (Noble termasuk proyek peserta); seleksi terbatas | Halaman resmi + formulir aplikasi terverifikasi | Tidak boleh disebut "audit penuh"; konfirmasi syarat/biaya sebelum mengandalkan |
| **OSTIF** ([get an audit](https://ostif.org/get-an-audit)) | Koordinasi audit profesional, scoping, sponsorship; biaya awal tipikal dilaporkan $30.000–$200.000 | Bisa membantu mencari sponsor/scoping; **tidak gratis otomatis** | Halaman resmi terverifikasi untuk intake/kisaran biaya | Butuh persetujuan Owner jika ada biaya; tanyakan opsi pro-bono/scoping, jangan berasumsi gratis |
| **NLnet / NGI0 + Radically Open Security** ([NLnet funding](https://nlnet.nl/funding/), [ROS/NGI0 services](https://nlnet.nl/NGI0/services/)) | Hibah proyek open-source (biasanya €5k–€50k); grantee dapat meminta layanan audit ROS; NLnet tidak mendanai audit saja | Cocok bila ada roadmap teknis lebih luas dan dimensi Eropa/kriteria fund terpenuhi | Halaman resmi terverifikasi; putaran aplikasi dan syarat harus dicek | Bukan jalur audit instan; butuh proposal dan waktu |
| **Alpha-Omega (OpenSSF)** ([cara apply](https://alpha-omega.dev/grants/how-to-apply/)) | Hibah perbaikan keamanan open-source; bukan janji audit oleh Alpha-Omega | Proyek kecil/standalone sulit diprioritaskan; kuartalan, selektif | Halaman resmi terverifikasi untuk proses aplikasi | Dapat mendanai perbaikan/tooling; bukan pengganti review independen |
| **Tufts Cybersecurity Clinic** ([clinic](https://cybersecurity.tufts.edu/clinic)) | Layanan pro bono mahasiswa (source review, vulnerability assessment, pentest) untuk nonprofit/under-resourced; supervised | Kelayakan organisasi/proyek individual belum jelas; bukan spesialis kriptografi | Halaman resmi terverifikasi untuk layanan + inquiry | Jika memenuhi syarat, dapat menjadi review tambahan; kualitas/kecakupan harus dinilai |
| **GitHub Security Lab / fitur GitHub** ([open source](https://securitylab.github.com/open-source)) | Tools, guidance, scanning, vulnerability reporting gratis | Bukan audit manusia khusus proyek | Halaman resmi terverifikasi | Berguna untuk hardening, bukan bukti independent review |
| **OpenSSF Security Reviews** ([repo](https://github.com/ossf/security-reviews)) | Koleksi review publik + panduan assessment; kontribusi komunitas | Bukan penugasan auditor independen | Halaman resmi terverifikasi | Dapat dipakai untuk self-assessment terstruktur; jangan disebut audit formal |
| **OSS-Fuzz** ([acceptance](https://google.github.io/oss-fuzz/getting-started/accepting-new-projects/)) | Fuzzing kontinu gratis untuk proyek open-source terpilih; butuh target fuzzable dan dampak ekosistem | Tidak mencakup desain protokol/E2EE; PWA JS mungkin terbatas | Dokumentasi resmi terverifikasi | Pelengkap, bukan pengganti review |
| **Internet Bug Bounty (HackerOne)** ([program](https://hackerone.com/ibb?type=team)) | Program bounty pernah ada | **Tidak tersedia** — halaman resmi menyatakan sedang berhenti menerima submit baru | Halaman resmi terverifikasi | Jangan dijadikan rencana |
| Cryptography Stack Exchange / feedback peneliti informal | Diskusi publik | **Bukan** audit independen formal; tidak ada komitmen review | Tidak ada program formal terverifikasi | Boleh untuk pertanyaan teknis; tidak memenuhi gate |

**Rekomendasi urutan (tanpa tindakan eksternal sekarang):** (1) Patch the Planet (gratis, relevan stack); (2) OTF Security Lab jika misi memenuhi; (3) NLnet/Alpha-Omega bila ada roadmap yang layak; (4) Tufts clinic bila eligible; (5) OSTIF untuk bantuan scoping/sponsor — sadar biaya. Owner memutuskan pendekatan/biaya; assistant menyiapkan paket review (ringkasan desain, threat model, scope, pertanyaan) sebelum kontak resmi. Tidak menghubungi pihak luar, membuat akun, mengirim source privat, mengungkap secrets, atau menyepakati engagement tanpa otorisasi.

## 9. Pertanyaan utama untuk design reviewer (revisi 1)

1. Apakah pemisahan K-ACC-ROOT (hanya di recovery material) vs K-DEV-SIGN/K-DEV-ENC + delegation certificate sudah memadai, atau apakah capability/`delegationDepth` harus lebih ketat (mis. perangkat tidak boleh menerbitkan cert tanpa persetujuan kedua)?
2. Apakah konstruksi wrapping (`crypto_scalarmult` → HKDF-SHA-256 → XChaCha20-Poly1305, AAD = headerBytes, signature Ed25519 terpisah) benar, tidak memiliki ambiguitas kanonikalisasi/domain, dan sesuai API `libsodium-wrappers-sumo`? Apakah ada serangan cross-protocol/composition yang terlewat (mis. pemakaian ulang ephemeral key, konteks HKDF, panjang plaintext)?
3. Apakah prosedur rotasi K-ACC-WRAP epoch (draft → commit, re-wrap K-RES ke epoch baru + K-REC-PUB, grant + signed ack) mencegah silent data loss dan jendela akses berlebih? Apakah pemisahan lost vs compromised device dan kewajiban re-enkripsi sudah tepat?
4. Apakah model trust key directory (pin root fingerprint, TOFU, SAS, `prevHash` di dalam signed payload, genesis anchor, state lokal `{lastSeq, lastHeadHash}`, resolusi konflik deterministik termasuk root-signed `supersedes` dan fail-closed) memadai untuk MVP tanpa key transparency? Apakah batas split-view sudah diungkap dengan benar?
4a. Apakah pendekatan A (`initialWrapPub` di `account-genesis` bertanda tangan root) dan pengikatan public key grant ke `initialWrapPub` sudah memadai untuk perangkat kedua dan collaborator, termasuk saat rotasi epoch?
4b. Apakah state machine rotasi (statement DRAFT/commit/abort + objek ack di luar ledger, `manifestHash`, `ackSetHash`, `offlineWaivers`, expiry, aturan crash/partial failure) deterministik dan aman, atau apakah ack seharusnya menjadi bagian dari chain/per-issuer sub-ledger?
4c. Apakah pemisahan pemeriksaan (signature validity, issuer authorization, ordering, revocation effective time, trust anchor, split-view) dan aturan fail-closed untuk konflik sudah tepat, termasuk untuk revocation bersaing dan perangkat baru tanpa checkpoint?
4d. **F-17:** Apakah mekanisme kelengkapan inventaris terautentikasi (`TBD-INV-v1` per perangkat, manifest = gabungan commitment perangkat aktif, `inventorySetHash`, ACK mengikat commitment + `manifestCoversInventory`) benar-benar menahan server jahat/penahan yang menghilangkan envelope atau commitment? Apakah rekonsiliasi antar perangkat, perangkat offline/waiver, `wrap-rotation-repair`, dan gerbang retensi sudah cukup dan proporsional untuk MVP (snapshot penuh vs Merkle tree)?
4e. **F-18:** Apakah pemisahan chain immutable vs supersession semantik (canonical chain selection, supersession closure, invalidasi dependen, replay genesis, rekonstruksi state bagi perangkat yang sudah menerima statement tersupersede, aturan sequence sama) deterministik dan aman? Apakah ada kasus di mana dua perangkat dengan riwayat terautentikasi sama mencapai state berbeda atau statement dependen yang sah ikut terinvalidasi?
4f. **F-19:** Apakah pembedaan lima properti (autentisitas commitment, kesegaran, kelengkapan relatif commitment, ketersediaan envelope, eksistensi resource offline belum di-commit) dan protokol freeze checkpoint (checkpoint pasca-DRAFT diikat ACK, manifest baseline ∪ checkpoint, `inventorySetHash` efektif) benar-benar memisahkan autentisitas dari kesegaran? Apakah aturan waiver `retention-constrained` dan gerbang retensi `wrap-rotation-retire` (`reconciled`/`user-forced`, masa tenggang hanya waktu tunggu minimum, cleanup biasa vs security retirement, retensi tanpa batas sampai rekonsiliasi) aman dan proporsional untuk MVP? Apakah prosedur reconnect/repair dan aturan eligibilitas sync/rotasi cukup?
4g. **F-20:** Apakah prosedur pemulihan canonical suffix setelah root-signed menggantikan delegated pada seq N dengan keturunan N+1..M (definisi prefix/orphan/superseded, klasifikasi `reissuable`/`invalid-dependent`/`no-op`/`conflicting`, field `reissues`, seq/`prevHash` baru, otoritas root/device + konfirmasi pengguna, replay, persist atomik, withholding/split-view) deterministik, tidak dapat dieksploitasi untuk menerima kembali statement tersupersede, dan mencapai state sama untuk semua perangkat dengan evidence sama? Apakah pembatasan otoritas issue ulang sudah tepat?
5. Apakah parameter Argon2id default (moderate/interactive) dan minimum yang ditegakkan saat decrypt dapat diterima untuk perangkat target?
6. Apakah urutan review desain → finalisasi ADR → Stage 03B sudah konsisten dengan gate acceptance?

## 10. Status saat ini

- Independent review: **Not Performed**.
- Tidak ada reviewer yang dihubungi/dipilih secara resmi; kandidat di atas adalah riset dokumentasi.
- Stage 03A Revision 4 tidak memiliki acceptance E2EE; status keseluruhan Stage 03A: **Design Ready for Independent Review**. Stage 03B belum dimulai.
