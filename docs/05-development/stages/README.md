# Prompt Tahapan Pengembangan

## Tujuan dan cara kerja
Stage prompts membagi Development Master Prompt menjadi paket kerja yang berurutan dan dapat dieksekusi. Dokumen Product Vision, PRD, Technical Architecture, UI/UX Specification, Development Master Prompt, PROJECT_INDEX, dan AI_ONBOARDING tetap menjadi acuan utama.

**Status workflow: Assistant-designed; prompts are prepared for execution.** Owner tidak perlu meninjau atau menyetujui ulang setiap dokumen, keputusan teknis rutin, atau langkah implementasi yang sudah berada dalam ruang lingkup produk. Owner menjalankan pekerjaan dengan memberikan prompt stage yang relevan kepada AI coding agent di Freebuff. Prompt yang diberikan menjadi instruksi operasional untuk stage tersebut.

AI coding agent bertanggung jawab mengeksekusi instruksi, memeriksa repository, membuat perubahan yang diminta, menguji, memperbaiki, dan menyerahkan bukti. Assistant bertanggung jawab menjaga desain, arsitektur, urutan, dokumentasi, audit, dan kualitas keseluruhan berdasarkan hasil yang dibawa kembali Owner.

## Batas kewenangan
- Kerjakan satu stage pada satu waktu; jangan melompat melewati dependency atau acceptance gate.
- Ambil keputusan teknis rutin secara mandiri dalam batas arsitektur dan persyaratan yang telah ditetapkan. Pilih opsi aman, portabel, maintainable, dan hemat sumber daya; dokumentasikan alasan.
- Jangan meminta persetujuan Owner untuk revisi dokumentasi rutin, keputusan implementasi yang sudah ditentukan oleh dokumen, atau urutan kerja yang memang menjadi tanggung jawab teknis.
- Eskalasi hanya keputusan yang benar-benar mengubah visi/ruang lingkup, kebijakan bisnis, persyaratan wajib, arsitektur fundamental, atau memerlukan kewenangan Owner.
- Separate authorization tetap berlaku untuk penggunaan layanan berbayar/billing/upgrade, OAuth/app registration, akses eksternal yang berdampak, penghapusan data penting, commit/push jika belum diotorisasi, merge ke main, dan deployment.
- Pemberian prompt stage oleh Owner merupakan instruksi menjalankan stage tersebut, bukan izin otomatis untuk stage berikutnya atau tindakan eksternal di luar prompt.

## Aturan pelaksanaan
- Baca PROJECT_INDEX dan AI_ONBOARDING, lalu dokumen yang relevan dengan stage serta dependency-nya; jangan memuat semua dokumen tanpa kebutuhan.
- Pertahankan seluruh persyaratan wajib MVP: E2EE beserta key lifecycle; encrypted real-time sync lintas perangkat; Basic Collaboration; empat external storage provider beserta kedua mode; explicit consent untuk AI plaintext access; Basic Admin Dashboard; QA/security/release gates.
- Target Rp0 berlaku untuk Development AI dan development infrastructure. Product AI dan product operational infrastructure dinilai terpisah. Tidak ada paid fallback, billing, atau upgrade otomatis.
- Jangan mengklaim implementasi, pengujian, kompatibilitas provider, keamanan, atau kesiapan rilis tanpa bukti.
- Perbarui checkpoint/handoff dengan branch/commit, file, pengujian, hasil, risiko, dan tindakan berikutnya.
- Stage berikutnya dimulai menggunakan promptnya sendiri setelah dependency dan acceptance gate tahap sebelumnya terpenuhi.

## Urutan implementasi

| Stage | File | Hasil | Dependency/gate |
|---|---|---|---|
| 00 | STAGE_00_FOUNDATION_AND_DECISIONS.md | Validasi repository/lingkungan, draft ADR, kelayakan biaya/provider, rencana implementasi | Ready for Freebuff execution |
| 01 | STAGE_01_PLATFORM_FOUNDATION.md | App shell, fondasi auth, local-first persistence, dan batas modul | Stage 00 evidence dan keputusan blocker yang relevan |
| 02 | STAGE_02_EDITORS.md | Notepad dan Code Editor core lokal, import/export, recovery | Platform/local persistence |
| 03A | STAGE_03_E2EE.md | Desain keamanan (Revisi 8): verifikasi remediasi 10 temuan `FIXED_PENDING_REVIEW` + AI-14 restore/recovery challenge generation, AI-15 kompaksi tombstone/anti-resurrection, AI-16 quota abort rotasi, AI-17 batas abuse challenge head; root/device delegation, wrapping ber-AAD byte-level, signed statement dengan prevHash + genesis anchor, initialWrapPub di account-genesis, state machine rotasi IDLE→DRAFT→COMMITTED/ABORTED, inventory commitment `TBD-INV-v1` + rotation checkpoint/kesegaran + manifest kelengkapan terautentikasi + waiver sebagai pengecualian operasional disetujui pengguna + `TBD-WCHALLENGE-v1` + `wrap-rotation-retire` (`reconciledCheckpoints`/`unreconciledDevices`)/gerbang retensi aman, abort oleh root/perangkat aktif `key.rotate` + race deterministik + expiry kebijakan liveness, signed head `TBD-HEAD-v1` + evidence exchange + challenge-response freshness `TBD-HEAD-REQ-v1`/`TBD-HEAD-RESP-v1` (anti-replay), batas protokol `TBD-LIMITS-v1` + paginasi ber-binding + kapasitas per-device vs global akun (`MAX_ACCOUNT_INVENTORY_ENTRIES`/`MAX_MANIFEST_ENTRIES = 16384`) + deduplikasi deterministik, supersession semantik atas chain immutable + pemulihan canonical suffix (`reissues`, anti-eskalasi + bukti orphan), lost vs compromised device, key directory/initial trust + resolusi konflik deterministik, threat model (52 ancaman), metadata inventory, internal AI security design review plan + laporan/register/checkpoint review | Executed Revision 8 — Internal AI Security Design Review Completed — Findings Pending Remediation; bukan implementasi/acceptance |
| 03B | STAGE_03_E2EE.md | Implementasi E2EE dan key lifecycle | Desain 03A Revisi 8 + internal AI security design review selesai + temuan Critical/High ditangani + test plan tersedia + crypto ADR final; acceptance gate penuh |
| 04 | STAGE_04_REALTIME_SYNC.md | Encrypted cross-device sync, offline queue, conflict handling, recovery/version integrity | E2EE/key lifecycle diterima |
| 05 | STAGE_05_BASIC_COLLABORATION.md | E2EE sharing, invitations, Viewer/Editor, revocation, key rotation | E2EE dan sync contracts |
| 06 | STAGE_06_EXTERNAL_STORAGE.md | Empat provider adapter dan kedua storage modes | E2EE, adapter contracts, provider feasibility |
| 07 | STAGE_07_AI_WORKSPACE.md | Assistant/Editor/Agent, Built-in AI/BYOK separation, explicit plaintext consent | E2EE dan AI trust-boundary contracts |
| 08 | STAGE_08_ADMIN_QA_RELEASE.md | Basic Admin Dashboard, integrated QA/security, release/rollback evidence | Core MVP flows dan test environment |

Urutan ini adalah rencana dependency. Stage 00 dapat memperbaiki urutan berdasarkan bukti, tetapi tidak boleh mengurangi MVP. Perubahan terhadap visi, ruang lingkup, kebijakan, atau arsitektur fundamental harus dieskalasikan kepada Owner.

## Konten wajib setiap stage prompt
Setiap prompt memuat tujuan, prasyarat, dokumen relevan, ruang lingkup/pengecualian, urutan tugas, file/hasil yang diserahkan, acceptance criteria, pengujian/bukti, risiko security/privacy/data, batas biaya, kewenangan tindakan, checkpoint, dan kondisi penghentian.

Stage dinyatakan selesai hanya jika acceptance criteria didukung bukti, hasil pengujian aktual dicatat, checkpoint diperbarui, risiko/masalah yang belum selesai diungkapkan, dan handoff siap untuk stage berikutnya.

## Batas keamanan dan penyimpanan
- Local-first editor, local database, autosave, dan recovery dapat dibangun sebelum E2EE.
- Authentication/account foundation tidak menggantikan E2EE.
- Tidak boleh ada cloud persistence, cloud sync, atau upload Encrypted Workspace Storage dengan konten plaintext sebelum E2EE, key lifecycle, dan acceptance gate terkait terpenuhi.
- Stage 04, 05, dan 06 bergantung pada fondasi E2EE yang diterima.
- General External File Access dapat melibatkan file plaintext di provider sesuai pilihan pengguna; disclosure, scope, metadata, dan consent wajib transparan.
