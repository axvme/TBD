# Internal AI Security Design Review Plan — Stage 03A (E2EE Design and Security Readiness)

**Status:** Internal AI Security Design Review Completed — Findings Pending Remediation (Revision 5), lihat `AI_SECURITY_DESIGN_REVIEW_REPORT.md`, `AI_SECURITY_FINDINGS_REGISTER.md`, `AI_SECURITY_REVIEW_CHECKPOINT.md`. Rencana ini mendefinisikan review internal berbantuan AI; **bukan** audit independen, bukan sertifikasi keamanan, dan bukan bukti implementasi aman.
**Date:** 2026-12-19
**Revision:** Revision 5 (2026-12-19), base commit `f0f814e572b81711570fb30f6075bce744c55c9e`; mengganti ketergantungan wajib independent human security review dengan **Internal AI Security Design Review**, memperbarui format temuan/severity/status, serta menautkan laporan, findings register, dan checkpoint review. Revision 4 (base `5c20290d0ef6298b3ac586926f8c959a41b3bcf8`) memperluas scope untuk F-19..F-20; Revision 3 (base `ae68c7269bc3a896dfbd6856c5d8435c55fdf49b`) untuk F-17..F-18; Revision 2 (base `78716bd661cfc6107a12e099e7bea1e98749c1e4`) untuk F-13..F-16; Revision 1 (base `b218e073e032479860989e7e9066c86026312ce2`) untuk F-01..F-12.
**Base commit desain awal:** `0bdff5b0dbeb9d289f879d8e9defe259d6049f53`
**Related:** ADR-0007, PRD §18/§25, Technical Architecture §15, Security Test Plan, Acceptance Criteria, `THREAT_MODEL.md`, `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md`, `KEY_LIFECYCLE_DESIGN.md`, `METADATA_INVENTORY.md`, `AI_SECURITY_DESIGN_REVIEW_REPORT.md`, `AI_SECURITY_FINDINGS_REGISTER.md`, `AI_SECURITY_REVIEW_CHECKPOINT.md`, `STAGE_03_E2EE.md`.

## 1. Tujuan, sifat review, dan urutan

Proyek ini adalah proyek mandiri. Pemeriksaan desain keamanan dilakukan **secara internal dengan bantuan AI**; independent human security review **bukan** persyaratan wajib dan **tidak** dijadikan dependency Stage 03B.

Batasan yang wajib dipegang:

- Reviewer AI **tidak boleh** menganggap dokumen desain sebagai bukti implementasi, bukti ketahanan, atau bukti keamanan.
- Review AI **tidak boleh** disebut "independent audit", "security certification", "audit independen", atau "tersertifikasi". Pemeriksaan ini adalah review desain internal berbantuan AI.
- Review internal AI tidak menggantikan bukti implementasi/test Stage 03B. Semua mitigasi tetap berstatus desain sampai ada implementasi dan test aktual.

Urutan baku (konsisten dengan `STAGE_03_E2EE.md` dan `KEY_LIFECYCLE_DESIGN.md` §17):

1. Dokumen Stage 03A revisi terbaru di-commit (base Revision 5: `f0f814e572b81711570fb30f6075bce744c55c9e`).
2. **Internal AI security design review** dijalankan terhadap dokumen desain dan usulan ADR-0001/0002/0004.
3. Temuan dicatat di `AI_SECURITY_FINDINGS_REGISTER.md`; temuan Critical/High ditangani sebelum Stage 03B; temuan Medium wajib punya mitigasi atau keputusan acceptance risiko yang tercatat; residual risk tetap didokumentasikan.
4. Test plan (sudah tersedia di `docs/07-quality-assurance/SECURITY_TEST_PLAN.md` dan matriks tambahan di `THREAT_MODEL.md` §7b) ditinjau dan dilengkapi untuk temuan.
5. **ADR kriptografi difinalisasi** setelah temuan ditangani.
6. Acceptance gate Stage 03A terpenuhi; Stage 03B dijalankan dengan prompt terpisah. Stage 03B **tidak dimulai** sebelum itu.

## 2. Prinsip reviewer AI dan batas kejujuran

- Reviewer AI bersikap adversarial: mencari serangan konkret, asumsi yang tidak dibuktikan, kondisi race/rollback/replay/equivocation/partial failure/recovery deadlock, dan celah antara klaim dan mekanisme.
- Reviewer AI tidak menganggap mekanisme aman hanya karena memakai signature, hash, enkripsi, atau nama algoritma yang kuat; setiap klaim harus ditelusuri langkah demi langkah.
- Reviewer AI membedakan **cacat desain**, **risiko implementasi**, **keterbatasan platform**, dan **residual risk**.
- Reviewer AI tidak boleh mengarang bukti. Bila sesuatu tidak dapat diverifikasi dari dokumen/lingkungan, catat **UNVERIFIED** beserta bukti yang masih diperlukan.
- Reviewer AI tidak boleh menghapus temuan atau residual risk hanya agar hasil terlihat bersih.
- Reviewer AI tidak boleh mengubah algoritma/konstruksi kriptografi tanpa temuan teknis yang jelas dan terdokumentasi; perubahan konstruksi harus tercatat di findings register dan ADR.
- Keterbatasan review AI yang wajib disebut di laporan: model AI dapat melewatkan serangan, dapat salah menilai kewajaran protokol, tidak menjalankan kode/uji, tidak melakukan analisis formal, dan tidak memiliki tanggung jawab hukum/independensi seperti auditor manusia. Hasil review tidak boleh dipakai untuk mengklaim keamanan implementasi atau kesiapan produksi.

## 3. Scope review desain (Stage 03A)

Wajib diperiksa, minimal:

1. Threat model dan trust boundaries (`THREAT_MODEL.md`).
2. Key hierarchy, root identity, device identity, delegation, dan revocation (`KEY_LIFECYCLE_DESIGN.md` §3–§5, §8–§10).
3. Algoritma, parameter, nonce, AAD, encoding, domain separation, dan key derivation (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §3–§7).
4. Envelope format dan signed statement (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8–§9).
5. Initial trust, TOFU, server key substitution, rollback, replay, dan split-view (`KEY_LIFECYCLE_DESIGN.md` §12).
6. Account wrapping key rotation dan content/resource key lifecycle (`KEY_LIFECYCLE_DESIGN.md` §7–§9).
7. Inventory commitment, freshness, checkpoint, manifest completeness, offline waiver, retention, dan retirement (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.7–§8.8; `KEY_LIFECYCLE_DESIGN.md` §7.3–§7.6).
8. Canonical chain, supersession, orphan suffix, reissue, replay, dan atomic persistence (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.6–§8.6a; `KEY_LIFECYCLE_DESIGN.md` §12.7–§12.8).
9. Lost device, compromised device, recovery, backup, restore, import, dan multi-device (`KEY_LIFECYCLE_DESIGN.md` §9–§11, §13–§14).
10. Collaboration, invitation, permissions, revocation, dan key distribution (Stage 05 boundary di desain).
11. AI plaintext access, consent, provider transmission, logs, indexing, dan analytics (`THREAT_MODEL.md`, `METADATA_INVENTORY.md`).
12. Metadata leakage, server compromise, XSS, CSP, PWA, local key protection, dan browser storage (`THREAT_MODEL.md`, `METADATA_INVENTORY.md`).
13. Sinkronisasi, conflict resolution, partial failure, crash recovery, dan no-silent-data-loss (batas desain Stage 03B/04).
14. Implementability, deterministic behavior, testability, dan interoperability.

Termasuk juga konsistensi lintas dokumen (prompt stage, index, checkpoint, review plan) dan pemetaan acceptance criteria/security test.

## 4. Scope implementasi (bukan bagian review desain)

Review desain tidak memeriksa kode karena Stage 03B belum dimulai. Saat Stage 03B/acceptance, bukti implementasi minimum yang wajib ada:

- Source `CryptoProvider` dan pemakaiannya di seluruh jalur konten (Notepad, Code Editor, workspace/files/attachments, AI history, collaboration, backup/version).
- Envelope parser/kanonisasi AAD, versioning, suite whitelist; tidak ada jalur plaintext ke server/provider pada storage/sync normal.
- Key store lokal: pembuatan kunci, wrapping, unlock/lock, penyimpanan, penghapusan; tidak ada secret di localStorage/URL/log.
- Enrollment/multi-device/SAS, device certificate/key directory, recovery export/restore, revoke/rotation, history/key association.
- Integrasi API: endpoint hanya menerima ciphertext/envelope/metadata minimum; authorization setiap operasi.
- Lexical XSS/CSP, sanitasi editor/import/export/print, service worker/PWA (saat tersedia).
- AI consent boundary dan BYOK isolation (saat Stage 07 diimplementasikan).
- Bukti pengujian: SEC-01..SEC-25 sesuai tahap, storage/network/log/backup/provider inspection, recovery/multi-device/tamper tests.

Pemeriksaan kode implementasi nanti dapat dilakukan internal (AI + pengujian); independent human audit tidak diwajibkan.

## 5. Format temuan dan severity

Setiap temuan wajib memiliki field berikut:

| Field | Isi wajib |
|---|---|
| ID | `AI-<nn>` (unik, tidak pernah dipakai ulang) |
| Severity | Critical / High / Medium / Low / Informational |
| Judul | Ringkat satu baris |
| Lokasi dokumen | File + bagian/baris yang direview |
| Area review | Salah satu dari 14 area §3 |
| Skenario eksploitasi | Langkah konkret penyerang/pengguna/keadaan gagal |
| Dampak | Akibat nyata (kebocoran, kehilangan data, bypass, DoS, state divergence, dsb.) |
| Bukti/alasan teknis | Kutipan/alur protokol yang membuktikan cacat atau keterbatasan; bila tidak dapat diverifikasi → `UNVERIFIED` + bukti yang diperlukan |
| Rekomendasi | Perbaikan desain/dokumen/test/ADR yang dapat ditindaklanjuti |
| Status | `OPEN`, `IN_PROGRESS`, `FIXED_PENDING_REVIEW`, `VERIFIED_RESOLVED`, `ACCEPTED_RISK`, `UNVERIFIED` |
| Tindak lanjut | Commit/perubahan yang menjawab temuan atau alasan penerimaan risiko |

Definisi severity:

| Severity | Definisi | Contoh | Aturan penutupan |
|---|---|---|---|
| Critical | Mematahkan jaminan E2EE/kehilangan data permanen/kebocoran kunci atau plaintext massal | Plaintext key/content ke server; recovery backdoor; AEAD tanpa autentikasi; bypass consent massal | Stop kerja; wajib diperbaiki + dibuktikan sebelum Stage 03B; tidak boleh diterima untuk acceptance |
| High | Akses tidak sah/kehilangan data signifikan/bypass kontrol pada kondisi realistis | Salah AAD/versioning; revoke tidak memblokir akses baru; enrollment tanpa verifikasi; retirement prematur | **Wajib ditangani sebelum Stage 03B**; bila tidak dapat diperbaiki desain, eskalasi Owner + mitigasi tertulis |
| Medium | Dampak terbatas/butuh kondisi khusus/metadata signifikan | Ambiguitas verifikasi statement; waiver oleh issuer compromised; DoS rotasi | Wajib punya mitigasi atau keputusan acceptance risiko yang tercatat sebelum Stage 03B; retest pada milestone |
| Low | Dampak kecil/defense-in-depth | Pesan error terlalu detail; dokumentasi tidak akurat | Perbaiki atau catat; tidak memblokir |
| Informational | Saran/praktik terbaik | Peningkatan dokumentasi/tooling | Catat; tidak memblokir |

Aturan status:

- `OPEN`: temuan baru/teridentifikasi, belum ada perubahan.
- `IN_PROGRESS`: sedang ditangani.
- `FIXED_PENDING_REVIEW`: sudah ada perubahan desain/dokumen yang menjawab temuan, tetapi belum diverifikasi ulang secara independen atau oleh test.
- `VERIFIED_RESOLVED`: sudah ditinjau ulang terhadap bukti yang tersedia dan/atau test implementasi lolos. Untuk Stage 03A (desain saja), status ini hanya dapat dipakai untuk temuan dokumentasi/konsistensi yang buktinya dapat diperiksa langsung dari dokumen; **bukan** untuk klaim keamanan implementasi.
- `ACCEPTED_RISK`: residual risk diterima secara eksplisit oleh Owner atau delegasi tertulis, dengan alasan dan batas waktu; tidak boleh dipakai untuk Critical/High yang menghalangi Stage 03B.
- `UNVERIFIED`: belum dapat diverifikasi dengan bukti yang tersedia; wajib mencantumkan bukti yang masih diperlukan.

Aturan gate:

- Temuan **Critical/High wajib ditangani sebelum Stage 03B**; Stage 03A tidak boleh dinyatakan lulus bila temuan Critical/High masih terbuka.
- Temuan **Medium** harus memiliki mitigasi atau keputusan penerimaan risiko yang tercatat.
- **Semua residual risk tetap didokumentasikan**; tidak ada penghapusan temuan/residual risk untuk memperbaiki penampilan status.
- Hasil review harus menyebut keterbatasan pemeriksaan AI dan tidak boleh memakai istilah "independent audit" atau "security certification".

## 6. Evidence review

Hasil review internal AI disimpan di repository:

1. `AI_SECURITY_DESIGN_REVIEW_REPORT.md` — ringkasan, cakupan, metode, temuan per severity, skenario serangan, keputusan, residual risks, area UNVERIFIED, rekomendasi tahap berikutnya, keterbatasan AI review.
2. `AI_SECURITY_FINDINGS_REGISTER.md` — setiap temuan dengan field §5 dan status.
3. `AI_SECURITY_REVIEW_CHECKPOINT.md` — status pekerjaan, cakupan yang sudah direview, temuan terbuka, dan langkah berikutnyaagar review tidak diulang.

Evidence yang wajib ada sebelum Stage 03B dibuka:

- Register temuan dengan status terkini; tidak ada Critical/High berstatus `OPEN`/`IN_PROGRESS`/`UNVERIFIED`.
- Daftar perubahan dokumen/ADR yang menjawab temuan beserta commit.
- Test plan (SEC-01..SEC-25 + sub-test revisi 1–5) yang mencakup skenario mitigasi.
- Daftar residual risk yang diungkap ke pengguna/checkpoint.
- Pernyataan batas: dokumen desain dan review AI bukan bukti implementasi; tidak ada klaim E2EE Verified/Implementation Accepted tanpa bukti Stage 03B.

## 7. Remediation dan retest

- Maintainer/AI agent menangani temuan di branch kerja; commit merujuk ID temuan; tidak boleh melonggarkan acceptance criteria atau test untuk menutupi temuan.
- Perubahan desain dicatat di `CHANGELOG`/checkpoint dan, bila mengubah protokol, direview ulang secara internal terhadap daftar temuan.
- Untuk temuan yang hanya dapat dibuktikan pada implementasi, status tetap `OPEN`/`UNVERIFIED` dengan bukti yang diperlukan sampai Stage 03B.
- Laporan/register menyimpan temuan asli, perbaikan, dan status; riwayat tidak dihapus.

## 8. Pertanyaan review untuk reviewer AI (revisi 1–5)

1. Apakah pemisahan K-ACC-ROOT (hanya di recovery material) vs K-DEV-SIGN/K-DEV-ENC + delegation certificate sudah memadai, atau apakah capability/`delegationDepth` harus lebih ketat?
2. Apakah konstruksi wrapping (`crypto_scalarmult` → HKDF-SHA-256 → XChaCha20-Poly1305, AAD = headerBytes, signature Ed25519 terpisah) benar, tidak ambigu, dan sesuai API `libsodium-wrappers-sumo`? Adakah serangan cross-protocol/composition yang terlewat?
3. Apakah prosedur rotasi K-ACC-WRAP epoch (draft → commit, re-wrap K-RES ke epoch baru + K-REC-PUB, grant + signed ack) mencegah silent data loss dan jendela akses berlebih? Apakah pemisahan lost vs compromised device tepat?
4. Apakah model trust key directory (pin root fingerprint, TOFU, SAS, `prevHash` di dalam signed payload, genesis anchor, state lokal `{lastSeq, lastHeadHash}`, resolusi konflik deterministik termasuk root-signed `supersedes`, fail-closed) memadai untuk MVP tanpa key transparency? Apakah batas split-view diungkap dengan benar?
4a. Apakah pendekatan A (`initialWrapPub` di `account-genesis`) dan pengikatan public key grant ke `initialWrapPub` memadai untuk perangkat kedua dan collaborator, termasuk saat rotasi epoch?
4b. Apakah state machine rotasi deterministik dan aman, atau apakah ack seharusnya menjadi bagian dari chain/per-issuer sub-ledger?
4c. Apakah pemisahan pemeriksaan (signature validity, issuer authorization, ordering, revocation effective time, trust anchor, split-view) dan aturan fail-closed untuk konflik sudah tepat?
4d. **F-17:** Apakah kelengkapan inventaris terautentikasi (`TBD-INV-v1`, manifest = gabungan commitment perangkat aktif, `inventorySetHash`, ACK mengikat cakupan, `wrap-rotation-repair`, gerbang retensi) menahan server jahat/penahan yang menghilangkan envelope/commitment? Apakah cukup proporsional untuk MVP (snapshot penuh vs Merkle tree)?
4e. **F-18:** Apakah pemisahan chain immutable vs supersession semantik deterministik dan aman? Adakah kasus dua perangkat dengan riwayat sama mencapai state berbeda atau statement dependen sah ikut terinvalidasi?
4f. **F-19:** Apakah lima properti (autentisitas, kesegaran, kelengkapan relatif, ketersediaan envelope, eksistensi resource offline belum di-commit) dan protokol freeze checkpoint memisahkan autentisitas dari kesegaran? Apakah waiver `retention-constrained`, `wrap-rotation-retire` (`reconciled`/`user-forced`, `reconciledCheckpoints`, `unreconciledDevices`), masa tenggang hanya minimum wait, cleanup vs security retirement, dan retensi tanpa batas sampai rekonsiliasi aman dan proporsional?
4g. **F-20:** Apakah pemulihan canonical suffix (prefix/orphan/superseded, klasifikasi `reissuable`/`invalid-dependent`/`no-op`/`conflicting`, `reissues`, seq/`prevHash` baru, anti-eskalasi cert/DRAFT, bukti orphan asli, konfirmasi pengguna, replay, persist atomik, withholding/split-view) deterministik dan aman? Apakah pembatasan otoritas issue ulang tepat?
5. Apakah parameter Argon2id default dan minimum yang ditegakkan saat decrypt dapat diterima untuk perangkat target?
6. Apakah aturan eligibilitas sync/rotasi dan batas split-view/withholding cukup untuk MVP?

## 9. Status saat ini

- Internal AI security design review: **Completed — Findings Pending Remediation** (Revision 5).
- Review internal AI bukan audit independen dan bukan sertifikasi keamanan. Independent human review tidak diwajibkan dan tidak dilakukan.
- Stage 03A Revision 5 tidak memiliki acceptance E2EE; Stage 03B belum dimulai dan menunggu temuan Critical/High ditangani, test plan tersedia, dan acceptance gate terpenuhi.
