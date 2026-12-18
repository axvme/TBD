# Prompt Tahapan Pengembangan

## Tujuan dan kewenangan

Stage prompts membagi Development Master Prompt menjadi paket pekerjaan dengan batasan yang jelas. Dokumen Product Vision, PRD, Technical Architecture, UI/UX Specification, Development Master Prompt, PROJECT_INDEX, dan AI_ONBOARDING yang telah disetujui tetap menjadi acuan utama.

**Status: Draft — Menunggu Persetujuan Owner.** Setiap stage prompt di sini hanya merupakan usulan untuk ditinjau. Keberadaannya di GitHub atau dalam commit dokumentasi tidak memberikan kewenangan untuk memulai implementasi. Tidak ada stage yang boleh dimulai sebelum Owner secara eksplisit menyetujui stage tersebut beserta ruang lingkupnya.

## Aturan pelaksanaan

- Kerjakan hanya satu stage yang telah diizinkan Owner pada satu waktu; jangan pernah melanjutkan ke stage berikutnya secara otomatis.
- Baca hanya dokumen relevan dan dependensi yang ditunjukkan oleh PROJECT_INDEX; perluas konteks jika dibutuhkan untuk menjaga keamanan, ketepatan, atau mengatasi risiko lintas-modul.
- Pertahankan seluruh persyaratan wajib MVP: E2EE beserta seluruh siklus key; Real-Time Sync lintas perangkat; Basic Collaboration; empat external storage provider beserta kedua mode; persetujuan eksplisit atas akses data AI; Basic Admin Dashboard; serta QA/security/release gates.
- Prioritas gratis terlebih dahulu berlaku untuk Development AI dan infrastruktur pengembangan. Tidak boleh menggunakan layanan berbayar, billing, upgrade akun, atau menimbulkan biaya tanpa persetujuan terpisah.
- Jangan mengubah ruang lingkup produk, arsitektur, keamanan, komitmen provider, data model, atau kebijakan bisnis tanpa persetujuan.
- Cryptography, identity, authorization, sync, recovery, dan migration wajib melalui independent review serta pengujian berbasis risiko.
- Jangan pernah menyatakan implementasi, pengujian, kompatibilitas provider, keamanan, atau kesiapan rilis telah tercapai tanpa bukti.
- Perbarui checkpoints/handoff menggunakan informasi aktual: branch/commit, file, pengujian beserta hasilnya, risiko, persetujuan, dan tindakan berikutnya.
- Persetujuan suatu stage tidak berarti persetujuan untuk commit, merge ke main, deployment, layanan berbayar, atau stage berikutnya, kecuali dinyatakan secara eksplisit.

## Urutan yang diusulkan

| Stage | File | Hasil | Dependensi |
|---|---|---|---|
| 00 | STAGE_00_FOUNDATION_AND_DECISIONS.md | Validasi repository/lingkungan, draft ADR, kelayakan biaya/provider, dan rencana implementasi | Persetujuan Owner untuk Stage 00 |
| 01 | STAGE_01_PLATFORM_FOUNDATION.md | App shell, fondasi auth, local-first persistence, dan batas modul; belum mengirim konten plaintext ke cloud | Keputusan Stage 00 disetujui |
| 02 | STAGE_02_EDITORS.md | Notepad dan Code Editor core yang bekerja secara lokal, termasuk import/export dan recovery | Platform/local persistence |
| 03 | STAGE_03_E2EE.md | Desain dan implementasi E2EE beserta seluruh key lifecycle, setelah independent security review | Crypto ADR, local data model, dan independent security review |
| 04 | STAGE_04_REALTIME_SYNC.md | Encrypted cross-device sync, offline queue, conflict handling, dan recovery/version integrity | E2EE/key lifecycle yang diterima dan local data model |
| 05 | STAGE_05_BASIC_COLLABORATION.md | Basic E2EE sharing, Owner/Editor/Viewer, invitations, revocation, dan key rotation | E2EE/key lifecycle dan sync contracts |
| 06 | STAGE_06_EXTERNAL_STORAGE.md | Empat provider adapter, kedua storage mode, serta batasan yang diverifikasi | E2EE, adapter contracts, dan kelayakan provider |
| 07 | STAGE_07_AI_WORKSPACE.md | AI Assistant/Editor/Agent, pemisahan Built-in AI/BYOK, dan consent untuk akses plaintext | E2EE dan AI data-access/trust-boundary contracts |
| 08 | STAGE_08_ADMIN_QA_RELEASE.md | Basic Admin Dashboard MVP, QA/security terintegrasi, serta bukti kesiapan release/rollback | Alur inti MVP dan test environment |

Urutan ini merupakan rancangan awal berdasarkan dependensi, bukan izin untuk memulai atau jaminan bahwa urutannya final. Stage 00 dapat merekomendasikan perubahan urutan; perubahan terhadap ruang lingkup atau arsitektur yang telah disetujui tetap memerlukan persetujuan Owner.

## Konten wajib dalam setiap stage prompt

Status; tujuan; prasyarat; daftar dokumen acuan yang harus dibaca; ruang lingkup/pengecualian; urutan tugas; hasil/file yang harus diserahkan; acceptance criteria; pengujian/bukti; risiko security/privacy/data; batasan biaya; persetujuan yang diperlukan; pembaruan checkpoint; dan kondisi untuk menghentikan pekerjaan.

Sebuah stage hanya dianggap selesai jika acceptance criteria didukung bukti, pengujian memiliki hasil aktual, checkpoints telah diperbarui, masalah yang belum terselesaikan telah diungkapkan, dan Owner menerima handoff.
## Batas dependensi keamanan dan penyimpanan

- Tahap local-first boleh membangun editor, local database, autosave, dan recovery sebelum E2EE.
- Authentication/account foundation dapat disiapkan lebih awal, tetapi bukan pengganti E2EE.
- Tidak boleh ada cloud persistence, cloud sync, atau upload Encrypted Workspace Storage yang membawa konten plaintext sebelum E2EE, key lifecycle, dan acceptance gate terkait disetujui serta diimplementasikan.
- Stage 04, 05, dan 06 bergantung pada fondasi E2EE yang telah diterima; tidak boleh dipercepat dengan melewati tahap keamanan tersebut.
- Stage 00 wajib memvalidasi dependency graph berdasarkan repository dan environment aktual. Perubahan urutan yang diusulkan harus disertai alasan dan bukti; perubahan terhadap ruang lingkup/keputusan yang disetujui memerlukan persetujuan Owner.
