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
| Development Stage Prompts | docs/05-development/stages/ | Prompt eksekusi bertahap | Stage 00 Reviewed; Stage 01 Reviewed — accepted for foundation scope; Stage 02 Executed — committed & CI Pass, koreksi audit selesai, menunggu review assistant; Stage 03A Executed Revision 8 — Internal AI Security Design Review Completed — Findings Pending Remediation (bukan acceptance); Stage 03B Prepared / Dependency-Gated; Stages 04–08 Prepared / Dependency-Gated |
| AI Onboarding | docs/AI_ONBOARDING.md | Onboarding dan workflow AI Agent | Operational reference |
| Project Index | docs/PROJECT_INDEX.md | Indeks dokumentasi dan navigasi | Operational reference |
| Final Cross-Document Audit | docs/10-audit/FINAL_CROSS_DOCUMENT_AUDIT.md | Temuan audit, perbaikan, risiko tersisa, dan batas verifikasi | Current |
| Stage 00 Review Bundle | STAGE_00_REVIEW_BUNDLE.md | Arsip lengkap laporan Stage 00 dan checkpoint yang diserahkan untuk audit | Reviewed archival snapshot |
| Stage 01 Implementation Report | docs/12-stage-01/STAGE_01_IMPLEMENTATION_REPORT.md | Bukti implementasi, pengujian, batas, dan item deferred Stage 01 | Reviewed — accepted for foundation scope |
| Stage 02 Implementation Report | docs/13-stage-02/STAGE_02_IMPLEMENTATION_REPORT.md | Bukti implementasi Notepad/Code Editor, pengujian, batas, dan item deferred Stage 02; disalin ke root `STAGE_02_IMPLEMENTATION_REPORT.md` | Executed — committed & CI Pass; koreksi audit selesai, menunggu review assistant |
| Security Architecture (Stage 03A, Revision 8) | docs/14-security-architecture/ | Threat model (52 ancaman), crypto protocol design (wrapping/AAD byte-level, signed statement dengan prevHash/supersedes/reissues, initialWrapPub, state machine rotasi, inventory commitment `TBD-INV-v1` + rotation checkpoint/kesegaran, waiver sebagai pengecualian operasional disetujui pengguna + `TBD-WCHALLENGE-v1`, `wrap-rotation-retire` dengan `reconciledCheckpoints`/`unreconciledDevices`, abort/race resolution, `TBD-HEAD-v1` + evidence exchange + challenge-response freshness `TBD-HEAD-REQ-v1`/`TBD-HEAD-RESP-v1`, `TBD-LIMITS-v1` dengan kapasitas per-device vs global akun + deduplikasi + paginasi ber-binding, supersession replay + pemulihan canonical suffix), key lifecycle (root/device delegation, wrap epoch rotation dengan kelengkapan + kesegaran inventaris terautentikasi + gerbang retensi aman, resolusi konflik directory + supersession semantik + pemulihan suffix), metadata inventory, internal AI security design review plan + laporan/register/checkpoint review (`AI-01..AI-13`, `AI-06A`, `AI-09A`, `AI-14..AI-17`; 19 temuan), verifikasi remediasi + restore/recovery challenge generation (`headChallengeGeneration`, `consumedChallenges`), kompaksi tombstone/anti-resurrection (`compactedTombstoneRoot`), quota abort rotasi (`MAX_ROTATION_ABORTS_PER_EPOCH`), batas abuse challenge head | Internal AI Security Design Review Completed — Findings Pending Remediation — tidak ada implementasi E2EE; review AI bukan audit independen |

5. DOKUMENTASI ROOT DAN NAVIGASI

- README.md — pengantar repository.
- docs/PROJECT_INDEX.md — indeks dokumentasi dan navigasi.
- docs/AI_ONBOARDING.md — onboarding AI Agent.
- STAGE_00_REVIEW_BUNDLE.md — arsip snapshot hasil Stage 00; bukan pengganti dokumen sumber kanonis bila artefak terpisah kemudian dipulihkan.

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

Stage 00 — Executed and reviewed (validation/planning only); no application source code was created.
Stage 01 — Executed and reviewed (2026-12-19); fondasi aplikasi, local-first persistence, auth lokal, kontrak, redaksi log, dan E2E tersedia. GitHub Actions CI run `50413182248` passed on commit `e588a4848b2265f2259de680fe7adf3dac3bba94`. Accepted for foundation scope only; deferred integrations are not production-ready. Bukti: `docs/12-stage-01/STAGE_01_IMPLEMENTATION_REPORT.md`.
Stage 02 — Executed (2026-12-19), committed & CI Pass, koreksi audit selesai, menunggu review assistant; inti Notepad (Rich Text, Markdown, Plain Text), Code Editor, lifecycle dokumen, impor/ekspor, autosave, dan recovery lokal tersedia. Commit sumber: `490a3d696fc3b45b14af72ea402a4af162bd71d3`; GitHub Actions CI run `50452958441` conclusion `success`. Laporan root ditambahkan di commit `a769d2b` (Stage 02) dan `fb10c5e` (Stage 01), dengan CI sukses (`50455396760`, `50455555245`). Verifikasi lokal awal: 80 test Vitest dan 8/8 Playwright E2E. Koreksi audit print/PDF flow dan rekonsiliasi laporan: verifikasi lokal 81 test Vitest, build, dan 8/8 E2E lulus; commit koreksi `43b39287395a372f62dcb15d75f09bba8e64f4ad` dengan GitHub Actions CI run `50457224130` conclusion `success`. Laporan: `docs/13-stage-02/STAGE_02_IMPLEMENTATION_REPORT.md` dan `STAGE_02_IMPLEMENTATION_REPORT.md`. `main` tidak diubah.
Stage 03A — Executed Revision 8 (2026-12-19, base `fefe80b1cd8c029a000fdc80601f3854381fcf5c`; Revision 7 base `b71df97ab9c29c9c8ed68bb237364059237072a9`; Revision 6 base `bb7cf09a4e032b28e6d939f62fb56a55badbffe4`; Revision 5 base `f0f814e572b81711570fb30f6075bce744c55c9e`): desain keamanan dan security readiness di `docs/14-security-architecture/`; internal AI security design review dijalankan (bukan audit independen/sertifikasi) dengan 19 temuan `AI-01..AI-13`, `AI-06A`, `AI-09A`, `AI-14..AI-17` (0 Critical, 3 High FIXED_PENDING_REVIEW, 11 Medium [9 FIXED_PENDING_REVIEW, 2 UNVERIFIED], 4 Low [2 FIXED_PENDING_REVIEW, 2 UNVERIFIED], 1 Informational UNVERIFIED; 0 OPEN, 14 FIXED_PENDING_REVIEW, 5 UNVERIFIED; status **Internal AI Security Design Review Completed — Findings Pending Remediation**). Revisi 8 memverifikasi kesepuluh temuan `FIXED_PENDING_REVIEW` terhadap dokumen — bukan bukti implementasi/test, tidak ada yang naik ke `VERIFIED_RESOLVED` — dan meremediasi empat temuan baru secara desain (`FIXED_PENDING_REVIEW`): AI-14 restore/recovery/import menaikkan `headChallengeGeneration` + membatalkan seluruh pending challenge + `consumedChallenges` monoton + konsumsi atomik (rollback penuh state lokal residual); AI-15 kompaksi tombstone hanya dengan konfirmasi pengguna eksplisit + checkpoint semua perangkat aktif memuat tombstone + rekonsiliasi + acknowledgment + `compactedTombstoneRoot` menolak resurrection + tanpa hapus otomatis; AI-16 abort non-root per `oldEpoch` dibatasi `MAX_ROTATION_ABORTS_PER_EPOCH = 4` pada canonical chain, root-signed abort/`supersedes` tetap pemulihan, konfirmasi pengguna/audit, tanpa hapus data; AI-17 `MAX_HEAD_CHALLENGE_PENDING_PER_TARGET = 1`, total ≤ 32, `MAX_HEAD_RESPONSES_PER_TARGET_WINDOW = 8` provisional + backoff, reconnect tidak diblokir. Revisi 7 meremediasi temuan lanjutan AI-06A/AI-09A menjadi `FIXED_PENDING_REVIEW`: `TBD-HEAD-v1` ambient bukan bukti kesegaran + challenge-response `TBD-HEAD-REQ-v1`/`TBD-HEAD-RESP-v1` (nonce 32 byte single-use, terikat account/requester/target/protokol, response mengikat head + challenge, replay/old/swapped ditolak, tidak menjawab = `unavailable`/`incomplete-evidence`); kapasitas inventory per-device (`MAX_INVENTORY_ENTRIES_PER_DEVICE = 4096`, snapshot 1 MiB) vs global akun (`MAX_ACCOUNT_INVENTORY_ENTRIES = 16384`, `MAX_MANIFEST_ENTRIES = 16384`, mengikat di atas worst-case 32 × 4096), deduplikasi deterministik per `(keyId,keyVersion)`/`entryHash` (konflik fail-closed), page ber-binding ke snapshot/version/hash, manifest/snapshot parsial tidak lengkap, penolakan aman tanpa hapus data + UI kapasitas. Revisi 6 meremediasi Medium AI-04/AI-05/AI-06/AI-09 menjadi `FIXED_PENDING_REVIEW`: waiver offline sebagai pengecualian operasional bertanda tangan yang disetujui pengguna (bukan bukti keadaan jaringan) + `TBD-WCHALLENGE-v1` + blokir `mode = reconciled`; `wrap-rotation-abort` oleh root/perangkat aktif `key.rotate` kapan pun selama DRAFT efektif tanpa COMMIT canonical + race DRAFT/ABORT/COMMIT deterministik + expiry kebijakan liveness + tanpa reuse `rotationNonce`/`newPub`; pertukaran signed head `TBD-HEAD-v1` saat sync normal/reconnect + split-view warning + evidence exchange + blokir operasi sensitif; batas protokol `TBD-LIMITS-v1` + paginasi berhash + perilaku tolak-sebelum-alokasi/fail-closed. Revisi 5 memperbaiki AI-01..AI-03: `wrap-rotation-retire` membawa `reconciledCheckpoints` (semua perangkat aktif untuk `reconciled`) dan `unreconciledDevices` (untuk `user-forced`) dengan `inventorySetHash` = COMMIT; issue ulang DRAFT memakai `rotationNonce`/`newPub` baru; issue ulang `device-cert` tidak boleh memperluas capability/`delegationDepth` atau mengganti kunci; statement `reissues` wajib disertai bukti byte orphan asli; serta menyelaraskan T-42/T-43/T-47/T-49/T-51/T-52. Revisi 4 (base `5c20290d0ef6298b3ac586926f8c959a41b3bcf8`) memperbaiki F-19..F-20; Revisi 4 memperbaiki temuan audit F-19..F-20: kesegaran inventaris rotasi (lima properti dibedakan, freeze checkpoint pasca-DRAFT diikat ACK, `inventorySetHash` atas himpunan efektif, waiver offline hanya commit `retention-constrained`, `wrap-rotation-retire` `reconciled`/`user-forced`, cleanup biasa vs security retirement, masa tenggang hanya waktu tunggu minimum, prosedur reconnect/recovery/repair, kepemilikan inventaris per asal, aturan eligibilitas sync/rotasi) dan pemulihan canonical suffix setelah supersession same-sequence (canonical prefix, orphaned suffix, klasifikasi `reissuable`/`invalid-dependent`/`no-op`/`conflicting`, field `reissues` pada seq/`prevHash` baru, otoritas + konfirmasi pengguna, replay genesis, persist atomik, fail-closed). Revisi 3 memperbaiki temuan audit F-17..F-18: kelengkapan inventaris rotasi terautentikasi (commitment `TBD-INV-v1` per perangkat + rantai `inventorySeq`/`prevInventoryHash`, manifest = gabungan commitment perangkat aktif, `inventorySetHash`, ack mengikat `inventoryVerified`/`manifestCoversInventory`, waiver offline tidak melemahkan kelengkapan, `wrap-rotation-repair`, gerbang retensi sebelum kunci/envelope lama di-retire) dan supersession semantik deterministik di atas chain immutable (canonical chain selection, supersession closure, invalidasi dependen, replay genesis, rekonstruksi state, aturan sequence sama, fail-closed). Isi dokumen: threat model 52 ancaman T-01..T-52, cryptographic protocol design dengan konstruksi wrapping X25519 → HKDF-SHA-256 → XChaCha20-Poly1305 + AAD, layout envelope v1, signed statement dengan `prevHash` di dalam payload dan genesis anchor, `initialWrapPub` di `account-genesis`, format DRAFT/commit/abort rotasi + objek ack, key lifecycle dengan K-ACC-ROOT terpisah dari perangkat, delegation certificate, K-ACC-WRAP-<epoch> state machine rotasi `IDLE → DRAFT → COMMITTED`/`ABORTED`, lost vs compromised device, key directory/initial trust + matriks resolusi konflik deterministik, metadata inventory, independent AI security design review plan). Revisi 3 memperbaiki F-17..F-18; Revisi 2 memperbaiki F-13..F-16 (prevHash di signed statement, publikasi public key wrapping awal, state machine rotasi terautentikasi, resolusi konflik deterministik fail-closed); Revisi 1 memperbaiki F-01..F-12. Status: **Internal AI Security Design Review Completed — Findings Pending Remediation** (Revision 8); tidak ada enkripsi, dependency kriptografi, perubahan schema/auth/IndexedDB, atau source code aplikasi yang diubah; independent human review tidak diwajibkan dan tidak dilakukan; AI review bukan audit independen. Urutan gate: internal AI security design review (selesai) → penanganan temuan Critical/High + test plan → finalisasi ADR kriptografi → Stage 03B. Stage 03B dan Stages 04–08 — Prepared / Dependency-Gated; jalankan menggunakan prompt stage masing-masing setelah dependency dan acceptance gate sebelumnya terpenuhi.

Owner menjalankan stage dengan memberikan prompt terkait kepada Freebuff. Tidak diperlukan persetujuan terpisah untuk setiap dokumen atau keputusan teknis rutin. Satu prompt hanya mencakup stage yang disebutkan dan tidak mengizinkan tindakan eksternal yang dikecualikan secara eksplisit.

13. DOKUMEN PENDUKUNG KANONIS

Development: DEVELOPMENT_EFFICIENCY_STANDARD.md; stages/README.md; STAGE_00_FOUNDATION_AND_DECISIONS.md; STAGE_01_PLATFORM_FOUNDATION.md; STAGE_02_EDITORS.md; STAGE_03_E2EE.md; STAGE_04_REALTIME_SYNC.md; STAGE_05_BASIC_COLLABORATION.md; STAGE_06_EXTERNAL_STORAGE.md; STAGE_07_AI_WORKSPACE.md; STAGE_08_ADMIN_QA_RELEASE.md.
AI Skills: AI_SKILLS_STANDARD.md; AI_SKILLS_TEMPLATE.md.
QA: QA_STRATEGY.md; TEST_MATRIX.md; SECURITY_TEST_PLAN.md; ACCEPTANCE_CRITERIA.md.
Checkpoints: PROJECT_STATE.md; ARCHITECTURE.md; IMPLEMENTATION_STATUS.md; TASK_LOG.md; KNOWN_ISSUES.md; NEXT_TASK.md; CHANGELOG.md; HANDOFF.md.
Security Architecture (Stage 03A, design only): THREAT_MODEL.md; CRYPTOGRAPHIC_PROTOCOL_DESIGN.md; KEY_LIFECYCLE_DESIGN.md; METADATA_INVENTORY.md; AI_SECURITY_DESIGN_REVIEW_PLAN.md; AI_SECURITY_DESIGN_REVIEW_REPORT.md; AI_SECURITY_FINDINGS_REGISTER.md; AI_SECURITY_REVIEW_CHECKPOINT.md. Review internal AI bukan audit independen/sertifikasi keamanan.
