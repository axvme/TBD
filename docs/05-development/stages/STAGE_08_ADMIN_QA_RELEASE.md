# Stage 08 — Basic Admin Dashboard, QA Terintegrasi, dan Kesiapan Release

**Status:** Draft — Menunggu Persetujuan Owner. **Pelaksanaan:** Dilarang sebelum stage ini dan release scope dan target deployment telah ditetapkan; deployment tetap memerlukan otorisasi terpisah.

## Tujuan dan prasyarat

Menyelesaikan Basic Admin Dashboard serta memastikan kesiapan kualitas, keamanan, dan operasional sistem berdasarkan bukti. Memerlukan core MVP workstreams yang dapat ditinjau, bukti Stage 03–07, deployment target yang disetujui, dan penanggung jawab operasional yang jelas. Production secrets, paid infrastructure, dan izin deployment memerlukan persetujuan terpisah.

## Baca terlebih dahulu

Admin/security/operations pada PRD; Admin Control Plane/auth/logging/infrastructure pada Technical Architecture; Admin pada UI/UX; QA Strategy/Test Matrix/Security Test Plan/Acceptance Criteria; Release Strategy/Checklist/Deployment/Rollback/Release Gates; serta checkpoints.

## Tugas

1. Implementasikan Basic Admin Dashboard sebagai Admin Control Plane yang terpisah, bukan sebagai akses ke private User Workspace.
2. Implementasikan Owner auth yang disetujui, global service controls, basic provider/feature management, infrastructure status, user/account management, security audit events, dan maintenance.
3. Pastikan Admin tidak dapat membaca BYOK keys atau private E2EE plaintext.
4. Jalankan integrated E2E QA untuk Notepad, Code Editor, AI, E2EE, local-first, sync, collaboration, serta keempat provider dan kedua mode.
5. Jalankan security tests untuk crypto/key lifecycle, authorization, metadata, AI consent, OAuth, offline queue, conflicts, backup/restore, dan data loss.
6. Uji performance, accessibility, browser/device compatibility, resilience, dan log redaction.
7. Lakukan simulasi backup/restore dan rollback menggunakan non-production data.
8. Siapkan incident response, monitoring, release notes, known limitations, serta privacy/security disclosures.
9. Verifikasi setiap release gate dengan bukti; tests yang belum dijalankan harus tetap berstatus Not Run/Blocked.
10. Serahkan rekomendasi release kepada Owner; jangan melakukan deployment.

## Kriteria penerimaan dan bukti

Batas Admin diterapkan dan terverifikasi; BYOK/private plaintext tidak dapat diakses Admin; seluruh kriteria wajib MVP memiliki bukti pengujian aktual; tidak ada blocker/critical security/data/cost issue yang tersisa; keempat provider memiliki live evidence independen; backup/rollback telah disimulasikan; deployment docs sesuai infrastruktur yang disetujui; limitations diungkapkan.

## Kondisi penghentian dan persetujuan

Setiap critical finding, bukti provider yang tidak lengkap, plaintext/key leakage, data loss, rollback gagal, billing tanpa persetujuan, atau production config yang belum diketahui akan memblokir release. Pemberian prompt ini mengotorisasi pelaksanaan Stage 08 untuk QA, Admin Dashboard, dan release-readiness assessment; rekomendasi release bukan izin deployment. Explicit deployment approval tetap wajib. Paid infra, domain/DNS, migrations, merge, dan public launch memerlukan persetujuan terpisah.