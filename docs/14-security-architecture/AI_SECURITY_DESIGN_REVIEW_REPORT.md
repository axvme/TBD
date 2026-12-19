# AI Security Design Review Report — Stage 03A Revision 5 (with Revision 6 remediation addendum)

**Status:** Internal AI Security Design Review Completed — Findings Pending Remediation.
**Date:** 2026-12-19
**Base commit:** review on `f0f814e572b81711570fb30f6075bce744c55c9e` (Revision 5); Medium remediation addendum on `bb7cf09a4e032b28e6d939f62fb56a55badbffe4` (Revision 6), branch `docs/cross-document-audit-2026-12`.
**Plan:** `AI_SECURITY_DESIGN_REVIEW_PLAN.md`
**Register:** `AI_SECURITY_FINDINGS_REGISTER.md`
**Checkpoint:** `AI_SECURITY_REVIEW_CHECKPOINT.md`

**Batas kejujuran:** Laporan ini adalah hasil **review desain internal berbantuan AI**. Ini **bukan** audit independen, bukan sertifikasi keamanan, bukan bukti bahwa implementasi aman, dan bukan acceptance Stage 03. Tidak ada E2EE yang diimplementasikan. Semua mitigasi di dokumen desain belum diuji.

## 1. Ringkasan

Review adversarial sistematis dilakukan terhadap dokumen Stage 03A setelah Revision 4 (`f0f814e5`) dan revisi konsistensi Revision 5. Hasil:

- **13 temuan**: 0 Critical, 3 High, 6 Medium, 3 Low, 1 Informational.
- Tiga temuan **High** ditemukan dan diperbaiki pada dokumen Revision 5: bukti checkpoint yang dapat diverifikasi untuk `wrap-rotation-retire` (`reconciledCheckpoints`), larangan pemakaian ulang `rotationNonce`/`newPub` pada issue ulang DRAFT, serta anti-eskalasi `device-cert` dan kewajiban bukti orphan asli untuk `reissues`. Semua berstatus **FIXED_PENDING_REVIEW**.
- Empat temuan Medium (AI-04 waiver tidak terbukti, AI-05 rotasi macet/availability, AI-06 batas split-view/evidence exchange, AI-09 batas ukuran belum konkret) semula **OPEN**; pada **Revision 6** keempatnya diremediasi secara desain dan berstatus **FIXED_PENDING_REVIEW** (belum `VERIFIED_RESOLVED`). Dua Medium, dua Low, dan satu Informational tetap **UNVERIFIED** dan memerlukan bukti implementasi/test.
- Tidak ditemukan cacat **Critical** yang dapat dibuktikan pada tingkat desain. Namun review tidak menyatakan lulus: masih ada temuan yang belum selesai/terverifikasi. Status yang dipakai: **Internal AI Security Design Review Completed — Findings Pending Remediation**.
- Tidak ada algoritma/konstruksi kriptografi yang diubah; perubahan Revision 5 adalah aturan verifikasi, format field statement, aturan issue ulang, dan konsistensi dokumen.
- Tidak ada source code, dependency, schema, auth, atau IndexedDB yang berubah. Stage 03B tidak dimulai.

## 2. Cakupan dan metode

**Cakupan dokumen:** `THREAT_MODEL.md` (52 ancaman), `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md`, `KEY_LIFECYCLE_DESIGN.md`, `METADATA_INVENTORY.md`, `AI_SECURITY_DESIGN_REVIEW_PLAN.md`, `STAGE_03_E2EE.md`, `PROJECT_INDEX.md`, checkpoint, dan referensi lintas dokumen. Dokumen historis Stage 00–02 tidak ditulis ulang; hanya dokumen aktif yang merujuk dependency review yang diperbarui.

**Metode:**

1. Baca ulang klaim tiap mekanisme dan cocokkan dengan alur protokol langkah demi langkah (bukan menerima signature/hash/AEAD sebagai bukti keamanan).
2. Untuk 14 area review (`AI_SECURITY_DESIGN_REVIEW_PLAN.md` §3), susun skenario serangan konkret dan telusuri: asumsi, titik keputusan, kondisi race/rollback/replay/equivocation/partial failure/recovery deadlock.
3. Periksa apakah mitigasi benar-benar menutup serangan; catat celah sebagai temuan dengan lokasi, bukti/alasan, rekomendasi.
4. Perbaiki cacat desain/konsistensi yang dapat dibuktikan pada dokumen Revision 5; catat sebagai `FIXED_PENDING_REVIEW` (bukan `VERIFIED_RESOLVED`).
5. Untuk hal yang memerlukan implementasi/test, catat `UNVERIFIED` beserta bukti yang diperlukan.
6. Jalankan pemeriksaan konsistensi dokumen dan `git diff --check`.

**Yang tidak dilakukan:** tidak ada eksekusi kode, tidak ada test, tidak ada benchmark, tidak ada analisis formal, tidak ada audit independen manusia, tidak ada kontak eksternal.

## 3. Temuan per severity (ringkas)

Detail lengkap ada di `AI_SECURITY_FINDINGS_REGISTER.md`.

| Severity | Temuan | Status | Inti |
|---|---|---|---|
| High | AI-01 | FIXED_PENDING_REVIEW | `wrap-rotation-retire` `mode = reconciled` tidak membawa bukti checkpoint pasca-COMMIT yang dapat diverifikasi; ditambahkan `reconciledCheckpoints` + `inventorySetHash` = COMMIT. |
| High | AI-02 | FIXED_PENDING_REVIEW | Issue ulang DRAFT rotasi berpotensi memakai ulang `rotationNonce`/`newPub`; diwajibkan nilai baru dan baseline segar. |
| High | AI-03 | FIXED_PENDING_REVIEW | Issue ulang `device-cert` dapat menaikkan capability/`delegationDepth` atau mengganti kunci; statement `reissues` tidak mewajibkan bukti orphan asli. Keduanya ditutup di aturan kerja. |
| Medium | AI-04 | FIXED_PENDING_REVIEW (Revision 6) | Waiver tidak dapat membuktikan unreachable; diremediasi: waiver = pengecualian operasional disetujui pengguna (daftar perangkat terdampak + konsekuensi retensi), hanya commit `retention-constrained`, tidak pernah mengotorisasi retirement; perangkat online dapat mengirim `TBD-WCHALLENGE-v1` yang memicu rekonsiliasi + blokir `mode = reconciled`. |
| Medium | AI-05 | FIXED_PENDING_REVIEW (Revision 6) | Rotasi dapat macet; diremediasi: `wrap-rotation-abort` oleh root atau perangkat aktif `key.rotate` kapan pun selama DRAFT efektif tanpa COMMIT canonical (dengan konfirmasi pengguna), race DRAFT/ABORT/COMMIT deterministik, `expiresAt` hanya kebijakan liveness, tanpa reuse `rotationNonce`/`newPub`, tanpa penghapusan data/kunci lama. |
| Medium | AI-06 | FIXED_PENDING_REVIEW (Revision 6) | Split-view/withholding; diremediasi: pertukaran signed head `TBD-HEAD-v1` saat sync normal/reconnect, split-view warning, simpan evidence bertentangan, blokir operasi sensitif, canonical chain selection + replay setelah evidence lengkap. Residual split-view/withholding server tetap dicatat; key transparency tetap rencana. |
| Medium | AI-07 | UNVERIFIED | Fingerprint/SAS bergantung pada perilaku pengguna; kebijakan blokir bila dilewati dan expiry/rate limit SAS belum konkret/teruji. |
| Medium | AI-08 | UNVERIFIED | Canonical JSON/domain hash belum punya test vector lintas library; interoperabilitas belum terbukti. |
| Medium | AI-09 | FIXED_PENDING_REVIEW (Revision 6) | Batas ukuran statement/array/snapshot belum konkret; diremediasi: tabel `TBD-LIMITS-v1` berversi + paginasi berhash + perilaku tolak-sebelum-alokasi/fail-closed/tanpa pemotongan diam-diam; nilai provisional sampai validasi Stage 03B. |
| Low | AI-10 | UNVERIFIED | CSP, PWA update trust, dan proteksi key lokal masih desain; belum ada bukti implementasi. |
| Low | AI-11 | UNVERIFIED | Batas consent AI dan isolasi BYOK baru kontrak Stage 07; belum dapat dinilai. |
| Low | AI-12 | FIXED_PENDING_REVIEW | Wording grace-period/retirement lama dan nama review plan tidak konsisten; diselaraskan. |
| Informational | AI-13 | UNVERIFIED | Review desain tidak membuktikan keamanan implementasi; semua mitigasi belum diuji. |

## 4. Temuan yang sudah diperbaiki (Revision 5 dan Revision 6)

- **AI-01:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3/§8.8/§9, `KEY_LIFECYCLE_DESIGN.md` §7.2/§7.6, `THREAT_MODEL.md` T-43/T-49/T-51, `METADATA_INVENTORY.md` — `wrap-rotation-retire` membawa `reconciledCheckpoints` (wajib semua perangkat aktif untuk `reconciled`, kosong untuk `user-forced`) dan `unreconciledDevices` (kebalikannya); `inventorySetHash` wajib sama dengan COMMIT; verifier yang tidak dapat memverifikasi checkpoint → fail-closed.
- **AI-02:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.6a definisi “Re-issued statement” + langkah 6; `KEY_LIFECYCLE_DESIGN.md` §12.8 butir 4/5 — DRAFT rotasi yang di-issue ulang wajib memakai `rotationNonce`/`newPub` baru dan baseline `inventoryCommitments` segar; reuse → `conflicting`.
- **AI-03:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.6a; `KEY_LIFECYCLE_DESIGN.md` §12.8; `THREAT_MODEL.md` T-52; `METADATA_INVENTORY.md` — cert issue ulang mempertahankan deviceId + public key dan tidak boleh memperbesar capability/`delegationDepth`; statement `reissues` wajib disertai bukti byte statement orphan asli; bukti tidak tersedia → pending/fail-closed.
- **AI-04 (Revision 6):** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3/§8.5/§8.8/§8.10/§9; `KEY_LIFECYCLE_DESIGN.md` §7.3–§7.4/§7.6/§12.4/§12.6; `THREAT_MODEL.md` T-43/T-49/T-51; `METADATA_INVENTORY.md`; `ACCEPTANCE_CRITERIA.md` — waiver offline sebagai pengecualian operasional bertanda tangan yang disetujui pengguna (daftar perangkat terdampak + konsekuensi retensi), bukan bukti keadaan jaringan; hanya commit `retention-constrained`; tidak pernah mengotorisasi retirement; objek `TBD-WCHALLENGE-v1` dari perangkat online/aktif memicu `waiver-challenged`, rekonsiliasi, dan blokir `wrap-rotation-retire` `mode = reconciled`; waiver/challenge/rekonsiliasi/`user-forced` dipisahkan; skenario perangkat online yang keliru di-waive ditambahkan pada threat model, acceptance criteria, dan test mapping.
- **AI-05 (Revision 6):** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3/§8.5/§9; `KEY_LIFECYCLE_DESIGN.md` §7.1/§7.3–§7.4/§7.6/§12.4/§12.6; `THREAT_MODEL.md` T-35/T-43/T-47/T-49/T-51 — `wrap-rotation-abort` dapat ditandatangani root atau perangkat aktif `key.rotate` (issuer DRAFT atau perangkat aktif lain) kapan pun selama DRAFT efektif dan belum ada COMMIT canonical, `rotationId` = hash DRAFT tepat, konfirmasi pengguna; `expiresAt` hanya kebijakan liveness/operasional (bukan bukti kriptografis); resolusi race DRAFT/ABORT/COMMIT deterministik pada canonical chain; `rotationNonce`/`newPub` tidak pernah dipakai ulang setelah ABORT; abort tidak menghapus envelope/key epoch/inventory lama; skenario uji issuer offline permanen, issuer dicabut, server menahan DRAFT, ABORT bersaing COMMIT, crash saat pembatalan ditambahkan.
- **AI-06 (Revision 6):** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.5/§8.6a/§8.10/§9; `KEY_LIFECYCLE_DESIGN.md` §12.4/§12.6/§12.8; `THREAT_MODEL.md` T-44/T-48/T-52; `METADATA_INVENTORY.md`; `ACCEPTANCE_CRITERIA.md` — signed chain head `TBD-HEAD-v1` ditukar setiap sinkronisasi normal dan reconnect; selisih tak terjelaskan → split-view warning, evidence bertentangan disimpan tanpa menimpa/menghapus, operasi sensitif diblokir, canonical chain selection + replay setelah evidence lengkap; prosedur evidence exchange saat reconnect; batas terhadap malicious server/withholding dan residual split-view dinyatakan eksplisit; key transparency tetap peningkatan terpisah.
- **AI-09 (Revision 6):** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.2/§8.3/§8.5/§8.7/§8.9/§9/§11; `KEY_LIFECYCLE_DESIGN.md` §7.1/§7.5/§7.6/§17; `THREAT_MODEL.md` T-33/T-43/T-49/T-51; `METADATA_INVENTORY.md`; `ACCEPTANCE_CRITERIA.md` — tabel konstanta protokol berversi `TBD-LIMITS-v1` (`MAX_STATEMENT_BYTES`, `MAX_STATEMENT_PAYLOAD_BYTES`, `MAX_ENVELOPE_HEADER_BYTES`, `MAX_SUPERSEDES`, `MAX_REISSUES`, `MAX_ACTIVE_DEVICES`, `MAX_INVENTORY_ENTRIES`, `MAX_INVENTORY_SNAPSHOT_BYTES`, `MAX_MANIFEST_ENTRIES`, `MAX_PAGE_BYTES`, `MAX_PAGE_ITEMS`, `MAX_STRUCTURE_DEPTH`, `MAX_EVIDENCE_BUNDLE_BYTES`), paginasi berhash untuk inventory/manifest/evidence, tolak sebelum alokasi/parsing, fail-closed, tanpa pemotongan diam-diam, snapshot parsial ditolak, data lokal tidak dihapus; nilai provisional sampai validasi Stage 03B.
- **AI-12:** `THREAT_MODEL.md` T-42/T-43/T-47/T-49/T-51/T-52 diselaraskan: masa tenggang hanya minimum wait dan tidak memicu retirement; retirement hanya lewat `wrap-rotation-retire`; commit sukses tidak mengotorisasi retirement; waiver tidak pernah mengotorisasi retirement. `INDEPENDENT_SECURITY_REVIEW_PLAN.md` diganti menjadi `AI_SECURITY_DESIGN_REVIEW_PLAN.md` dan seluruh referensi aktif diperbarui.

## 5. Temuan yang masih terbuka

- **OPEN:** tidak ada. AI-04, AI-05, AI-06, AI-09 diremediasi secara desain pada Revision 6.
- **UNVERIFIED (Medium/Low/Informational):** AI-07 (perilaku pengguna/SAS/expiry), AI-08 (test vector lintas library), AI-10 (CSP/PWA/key store lokal), AI-11 (consent AI/BYOK Stage 07), AI-13 (semua mitigasi belum diuji).
- **FIXED_PENDING_REVIEW (High/Medium/Low):** AI-01, AI-02, AI-03, AI-04, AI-05, AI-06, AI-09, AI-12 belum `VERIFIED_RESOLVED` karena belum ada review kedua atau test implementasi; nilai `TBD-LIMITS-v1` masih provisional.

Tidak ada temuan berstatus `VERIFIED_RESOLVED` atau `ACCEPTED_RISK` pada review ini.

## 6. Skenario serangan dan hasil pemeriksaan per area

| # | Area | Skenario konkret yang ditelusuri | Hasil |
|---|---|---|---|
| 1 | Threat model dan trust boundaries | Server compromised mencoba membaca konten/envelope; malicious operator menjadi admin; perangkat compromised membaca memori saat unlocked. Aset A-01..A-14, TB-1..TB-10, 52 ancaman diperiksa kelengkapan kolomnya. | Konsisten; tidak ada ancaman baru yang belum tercakup. Batas platform (XSS/extension/compromised device) diungkap. AI-13 mencatat semua mitigasi belum teruji. |
| 2 | Key hierarchy, root identity, delegation, revocation | Perangkat compromised dengan `device.enroll` menambah perangkat penyerang; perangkat delegated menerbitkan cert depth berlebih; issuer dicabut setelah statement. | Capability + `delegationDepth` max 2 + otorisasi pada state sebelum statement menutup penyalahgunaan setelah revocation; root tetap di recovery material. Residual: perangkat compromised yang memegang capability dapat bertindak sampai revocation/supersede (T-41), diungkap. |
| 3 | Algoritma, parameter, nonce, AAD, encoding, derivasi | Nonce reuse XChaCha20; AAD tidak mengikat header; HKDF tanpa context; `crypto_box` dipakai; ephemeral key dipakai ulang; Argon2id parameter diturunkan penyerang. | Konstruksi X25519→HKDF-SHA-256 (salt = SHA-256 context, info label tetap)→XChaCha20-Poly1305 + AAD `headerBytes` + signature Ed25519 terpisah konsisten; `crypto_box`/sealed box dilarang; nonce 192-bit acak; parameter Argon2id di header dengan minimum saat decrypt. Tidak ada perubahan algoritma. AI-08 mencatat belum ada test vector. |
| 4 | Envelope format dan signed statement | Mutasi byte header/`prevHash`/`directorySeq`/payload; payload duplikat/unknown field; `sigLen` salah; cross-check header↔payload. | Parse ketat + signature atas byte diterima + canonical JSON + cross-check header↔payload + `statementHash` berdomain. `reissues` ada di header bertanda tangan. |
| 5 | Initial trust, TOFU, server key substitution, rollback, replay, split-view | Server menyajikan genesis/wrap pub palsu; server menyajikan chain lebih pendek/lama; perangkat baru tanpa pin; split-view ke dua perangkat. | Pin fingerprint + genesis anchor + `initialWrapPub` + state `{lastSeq,lastHeadHash}` + notifikasi; rollback/gap/root equivocation fail-closed. TOFU dan split-view residual diungkap; AI-06/AI-07 mencatat batas bukti manusia/pertukaran evidence. |
| 6 | Account wrapping key rotation dan resource/backup key lifecycle | Commit palsu/incomplete; grant epoch baru belum terdistribusi; perangkat offline membuat envelope epoch lama; recovery backdoor. | State machine `IDLE→DRAFT→COMMITTED`/`ABORTED`, signed DRAFT/commit/abort/repair, manifest + ACK + checkpoint; envelope lama `retained` sampai `wrap-rotation-retire`; `K-REC-PUB` envelope tidak dihapus retirement; tidak ada escrow. AI-01/AI-02/AI-05 relevan. |
| 7 | Inventory commitment, freshness, checkpoint, manifest completeness, waiver, retention, retirement | Server menghilangkan envelope/commitment; perangkat offline membuat resource setelah baseline; issuer meng-commit dengan commitment lama; `reconciled` palsu; masa tenggang habis; `user-forced` tanpa konfirmasi. | Lima properti dipisahkan; rotation checkpoint pasca-DRAFT diikat ACK; manifest baseline ∪ checkpoint; `inventorySetHash` efektif; waiver hanya commit `retention-constrained`; `wrap-rotation-retire` hanya jalur retirement; grace bukan pemicu. AI-01 diperbaiki Revision 5; AI-04/AI-05/AI-09 diremediasi Revision 6 (`FIXED_PENDING_REVIEW`). |
| 8 | Canonical chain, supersession, orphan suffix, reissue, replay, atomic persistence | Sama-seq delegated vs root-signed; root menang setelah keturunan ada; issue ulang ganda/eskalasi; replay statement orphan; crash saat persist state baru. | Chain immutable + canonical prefix + orphan suffix tersimpan; klasifikasi fungsi murni; `reissues` pada seq/`prevHash` baru + anti-eskalasi + bukti orphan asli (AI-02/AI-03 diperbaiki); persist transaksi atomik, idempoten dari evidence store. |
| 9 | Lost/compromised device, recovery, backup, restore, import, multi-device | Kunci perangkat bocor; recovery key hilang/tercuri; restore backup lama; migrasi guest→akun; recovery Path B membuat epoch baru. | Lost vs compromised dipisah; compromised wajib rotasi semua K-RES + re-enkripsi; recovery material tidak pernah ke server; kehilangan total material = tidak dapat dipulihkan (diungkap). Backup/restore diverifikasi AEAD+AAD+key association. |
| 10 | Collaboration, invitation, permissions, revocation, key distribution | Reviewer/collaborator mencoba membaca envelope akun lain; collaborator dicabut masih fetch envelope; owner mengundang akun dengan chain tidak terverifikasi. | Envelope per akun collaborator ke wrap pub akun yang chain-nya diverifikasi; revocation ke depan + rotasi K-RES resource bersama; salinan yang sudah diunduh diungkap tidak dapat ditarik. AI-03 mencegah eskalasi saat reissue cert. |
| 11 | AI plaintext access, consent, provider transmission, logs, indexing, analytics | Prompt injection dari konten; background retry mengirim plaintext tanpa consent; BYOK key masuk context/log; index diunggah. | Kontrak consent per request/scope, tanpa background decryption/retry/fallback, index lokal, BYOK terpisah. Belum ada implementasi (Stage 07) → AI-11 UNVERIFIED. |
| 12 | Metadata leakage, server compromise, XSS, CSP, PWA, local key protection, browser storage | Server/admin membaca metadata; XSS via impor/Markdown/HTML; service worker lama; penyerang dengan akses profile browser. | Metadata minimum + U/M/O + redaksi log; sanitasi sudah ada untuk editor Stage 02; CSP/PWA/enkripsi lokal belum ada → AI-10 UNVERIFIED; batas compromised device diungkap. |
| 13 | Sinkronisasi, conflict resolution, partial failure, crash recovery, no-silent-data-loss | Server menahan ACK/grant; crash di tengah DRAFT/COMMIT; dua perangkat konflik state; upload ulang potongan berbeda. | Retry idempoten byte sama; chain menang atas journal; partial failure tetap DRAFT; tidak ada penghapusan epoch lama sebelum gerbang retensi; konflik directory deterministik. AI-05 mencatat deadlock availability; diremediasi Revision 6 (abort oleh root/perangkat aktif `key.rotate`, race deterministik, expiry kebijakan liveness; residual withholding server dicatat). |
| 14 | Implementability, deterministic behavior, testability, interoperability | Dua implementasi menghasilkan canonical JSON/hash berbeda; batas ukuran belum ada; verifier tanpa evidence checkpoint; test vector tidak ada. | Algoritma/urutan sudah diperinci; AI-01 (checkpoint proof), AI-02/AI-03 (reissue), AI-08 (test vector), AI-09 (batas ukuran `TBD-LIMITS-v1` diperbaiki Revision 6, provisional) mencatat sisa kerja sebelum/saat Stage 03B. |

## 7. Keputusan review

1. **Tidak ada temuan Critical** yang dapat dibuktikan dari dokumen desain.
2. **Tiga temuan High (AI-01..AI-03) diperbaiki secara desain di Revision 5** dan ditandai `FIXED_PENDING_REVIEW`. Perbaikan tidak mengubah primitive/konstruksi kriptografi; hanya menambah field bukti pada statement retire, aturan issue ulang yang aman, dan kewajiban bukti orphan.
3. **Temuan Medium/Low:** Medium OPEN sudah diremediasi di Revision 6 (AI-04/AI-05/AI-06/AI-09 → `FIXED_PENDING_REVIEW`); Medium `UNVERIFIED` (AI-07, AI-08) dan Low/Informational `UNVERIFIED` wajib diselesaikan sebelum Stage 03B acceptance: Medium harus punya mitigasi atau acceptance risiko tertulis; Critical/High tidak boleh terbuka sebelum Stage 03B.
4. **Tidak ada klaim lulus**: status tetap **Findings Pending Remediation**. Stage 03B belum boleh dimulai sampai temuan Critical/High tertangani dan terverifikasi, test plan tersedia, serta acceptance gate terpenuhi.
5. **Review AI tidak menggantikan audit independen** dan tidak boleh disebut sertifikasi; tidak ada independent human review yang dilakukan/diklaim.

## 8. Residual risks yang terdokumentasi

- Pengguna dapat melewati verifikasi fingerprint/SAS (TOFU) atau menyimpan recovery material tidak aman (T-05/T-22/T-31/T-32/T-45).
- Split-view dan withholding tidak terdeteksi penuh tanpa key transparency (T-44/T-48/T-52); pertukaran `TBD-HEAD-v1`/evidence (AI-06) menambah deteksi saat sync/reconnect, tetapi server dapat menahan bukti dan perangkat yang tidak pernah bertukar bukti dapat berpandangan berbeda.
- Perangkat compromised saat unlocked dapat membaca plaintext/memori; E2EE tidak melindungi endpoint terkompromi (T-15/T-16/T-25).
- Server/insider tetap dapat membaca metadata, menghapus/menahan data (availability), atau menyajikan client JS termodifikasi (T-10/T-11/T-18/T-38).
- Objek yang hanya ada di perangkat yang tidak pernah kembali dan belum pernah di-commit tidak dapat dipulihkan bila pengguna memilih `user-forced` (T-51, diungkap eksplisit).
- Waiver offline tetap dapat disalahgunakan issuer compromised untuk menunda rekonsiliasi; dampak dibatasi `retention-constrained` + `TBD-WCHALLENGE-v1` + blokir `mode = reconciled`, tetapi tidak ada bukti kriptografis keadaan jaringan (AI-04, FIXED_PENDING_REVIEW).
- Server dapat menahan DRAFT/ABORT/commitment sehingga rotasi tertunda; abort oleh root/perangkat aktif `key.rotate` mengurangi deadlock tetapi tidak menghilangkan DoS availability server (AI-05, FIXED_PENDING_REVIEW).
- Split-view/withholding: pertukaran `TBD-HEAD-v1` + evidence exchange mendeteksi selisih head saat sync/reconnect, tetapi server dapat menahan bukti, perangkat yang tidak pernah bertemu/bertukar bukti dapat berpandangan berbeda, dan key transparency tetap rencana (AI-06, FIXED_PENDING_REVIEW).
- Kesegaran inventaris hanya dapat dibuktikan oleh perangkat itu sendiri; verifier hanya mendeteksi rollback/baseline usang.
- Salinan yang sudah diunduh/didekripsi penyerang/collaborator tidak dapat ditarik kembali (T-41, T-19, T-20, T-32).
- Batas ukuran statement/array/snapshot sudah ditetapkan `TBD-LIMITS-v1` (provisional); batas awal dapat terlalu ketat/longgar sampai divalidasi benchmark Stage 03B, dan server tetap dapat menolak/menahan layanan (AI-09, FIXED_PENDING_REVIEW).
- Libsodium C audit 2017 dan noble 2022/2024 bukan audit wrapper rilis terkini atau protokol/integrasi ini (AI-13).

## 9. Area yang belum dapat diverifikasi (UNVERIFIED)

| Area/topik | Alasan belum dapat diverifikasi | Bukti yang masih diperlukan |
|---|---|---|
| Semua mitigasi keamanan desain (T-01..T-52) | Stage 03A dokumentasi saja; tidak ada implementasi/test | Implementasi Stage 03B + SEC-01..SEC-25 + sub-test revisi 1–5 |
| Test vector lintas library (libsodium ↔ noble) dan canonical JSON | Belum ada dependensi/kode/test vector | Test vector baku + hasil uji lintas library |
| Benchmark Argon2id dan ukuran bundle pada perangkat target | Belum dijalankan | Benchmark + konfirmasi parameter ADR |
| Perilaku UI fingerprint/SAS/expiry/rate limit | Belum ada UI | Test enrollment/collaborator dengan fingerprint salah/dilewati, SAS expired/replay |
| CSP client, PWA service worker, proteksi key lokal | Belum diimplementasikan | Implementasi + test XSS/CSP/SW/lock lokal |
| Consent AI dan isolasi BYOK | Stage 07 belum ada | Implementasi + test SEC-10..14 |
| Efektivitas `reconciledCheckpoints` dan anti-eskalasi reissue terhadap kode nyata | Hanya desain | Implementasi + test kasus positif/negatif sesuai `THREAT_MODEL.md` §7b |
| Split-view/evidence exchange | Tidak ada key transparency/pertukaran evidence | Desain tambahan atau keputusan acceptance risiko tertulis |
| Ketahanan terhadap compromised device/browser | Keterbatasan platform | Tidak dapat dibuktikan penuh; tetap diungkap |

## 10. Rekomendasi tahap berikutnya

1. Temuan Medium OPEN sudah diremediasi di Revision 6 (AI-04, AI-05, AI-06, AI-09 → `FIXED_PENDING_REVIEW`); kalibrasi nilai `TBD-LIMITS-v1` dan konfirmasi aturan abort/race/waiver-challenge/evidence exchange lewat ADR tetap diperlukan.
2. Sebelum Stage 03B, lakukan review ulang internal (AI/manusia internal) atas AI-01..AI-06, AI-09, dan AI-12 untuk memindahkan status ke `VERIFIED_RESOLVED` hanya berdasarkan bukti dokumen/test yang nyata.
3. Finalisasi ADR kriptografi (ADR-0001/0002/0004) dan tambahkan test vector lintas library + benchmark Argon2id sebagai bagian ADR/test plan.
4. Pada Stage 03B: implementasikan dan uji SEC-01..SEC-25 beserta sub-test revisi 1–5; buktikan `reconciledCheckpoints`, anti-eskalasi reissue, dan gerbang retensi dengan test negatif.
5. Jangan memulai Stage 03B sebelum temuan Critical/High tertangani dan acceptance gate terpenuhi; jangan mengklaim E2EE tersedia/terverifikasi aman sampai ada bukti implementasi.
6. Independent human review tidak diwajibkan; bila kelak dilakukan secara sukarela, hasilnya adalah tambahan dan tetap tidak boleh disebut sertifikasi tanpa prosesnya.

## 12. Addendum Revision 6 — remediasi temuan Medium

Pada Revision 6 (base `bb7cf09a4e032b28e6d939f62fb56a55badbffe4`), empat temuan Medium OPEN diremediasi secara desain: AI-04 (waiver offline sebagai pengecualian operasional bertanda tangan yang disetujui pengguna, hanya `retention-constrained`, tidak pernah mengotorisasi retirement, `TBD-WCHALLENGE-v1` + blokir `mode = reconciled`), AI-05 (`wrap-rotation-abort` oleh root/perangkat aktif `key.rotate` kapan pun selama DRAFT efektif tanpa COMMIT canonical, race DRAFT/ABORT/COMMIT deterministik, expiry kebijakan liveness, tanpa reuse nonce/newPub, tanpa hapus data/kunci lama), AI-06 (pertukaran signed head `TBD-HEAD-v1`, split-view warning, penyimpanan evidence bertentangan, blokir operasi sensitif, canonical chain selection/replay setelah evidence lengkap), dan AI-09 (batas protokol `TBD-LIMITS-v1` + paginasi berhash + perilaku fail-closed). Status keempatnya kini `FIXED_PENDING_REVIEW`; tidak ada yang `VERIFIED_RESOLVED`, karena belum ada implementasi/test dan beberapa nilai (`TBD-LIMITS-v1`, default `expiresAt`) masih provisional. Status review tetap **Internal AI Security Design Review Completed — Findings Pending Remediation**. AI-01..AI-03 dan AI-12 tetap `FIXED_PENDING_REVIEW`; AI-07, AI-08, AI-10, AI-11, AI-13 tetap `UNVERIFIED`. Residual split-view/withholding server, waiver yang tidak membuktikan keadaan jaringan, dan keterbatasan bukti implementasi tetap dicatat. Tidak ada perubahan algoritma/konstruksi kriptografi, source code, dependency, schema, auth, atau IndexedDB; Stage 03B belum dimulai; ini tetap bukan audit independen atau sertifikasi keamanan.

## 11. Keterbatasan review AI dan penafian

- Model AI dapat melewatkan serangan, salah menilai keamanan komposisi protokol, atau terlalu percaya pada konsistensi dokumen. Review ini tidak menjalankan kode, tidak melakukan analisis formal, tidak membuktikan ketahanan implementasi, dan tidak memiliki independensi atau akuntabilitas auditor manusia.
- Tidak ada temuan yang dikarang: semua temuan merujuk bagian dokumen yang dapat diperiksa. Hal yang memerlukan implementasi ditandai UNVERIFIED, bukan dianggap selesai.
- Review ini **bukan** “independent audit” dan **bukan** “security certification”. Dokumen desain dan hasil review ini tidak boleh dipakai untuk mengklaim E2EE Verified, Implementation Accepted, atau production readiness.
- Tidak ada perubahan source code, dependency, schema, auth, IndexedDB, layanan berbayar, OAuth registration, deployment, PR, merge, atau perubahan `main`. Stage 03B tidak dimulai.
