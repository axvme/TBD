# Stage 05 — Basic E2EE Collaboration

**Status:** Prepared — Dependency-Gated. Prompt ini menjadi instruksi eksekusi untuk stage yang disebutkan ketika diberikan kepada AI coding agent. Tidak diperlukan persetujuan stage tambahan.

## Tujuan dan prasyarat

Menghadirkan Basic Collaboration yang wajib tersedia tanpa menundanya demi advanced simultaneous editing. Memerlukan E2EE/key envelopes Stage 03, sync contracts Stage 04, serta desain invite/permission/revocation yang difinalisasi pada tahap desain sebelumnya.

## Baca terlebih dahulu

Basic Collaboration pada PRD; collaboration/permission/E2EE pada Technical Architecture; Collaboration Management pada UI/UX; Security Test Plan; Test Matrix; Acceptance Criteria; dan ADR yang relevan.

## Tugas

1. Implementasikan private/restricted sharing dan invitations yang terikat pada identitas penerima.
2. Implementasikan hanya role Owner, Editor, dan Viewer.
3. Terapkan backend/client permissions untuk read, write, export, history, sync, invitation, dan key-envelope retrieval.
4. Implementasikan status invitations pending/accepted/expired/revoked serta member list.
5. Implementasikan perubahan role, remove, leave, dan revoke.
6. Gunakan per-resource content keys dan encrypted key envelopes untuk collaborator yang berwenang.
7. Saat revocation, blokir akses berikutnya sesuai protocol dan lakukan key rotation untuk konten mendatang.
8. Jelaskan bahwa salinan yang sebelumnya telah diunduh/didekripsi tidak dapat dihapus dari jarak jauh.
9. Pastikan Viewer bersifat read-only dan Editor hanya memiliki akses pada resource yang diizinkan.
10. Pertahankan E2EE dan collaboration sync yang aman terhadap conflict.

## Pengecualian ruang lingkup

Advanced simultaneous editing, cursors, selections, presence, dan advanced collaborative editing tetap berada dalam roadmap. Jangan menambahkan public links atau role lain tanpa persetujuan.

## Kriteria penerimaan dan bukti

Invite lifecycle/recipient binding berfungsi; roles diterapkan di server; IDOR/escalation ditolak; server hanya menyimpan ciphertext/encrypted envelopes; revocation dan future key rotation terverifikasi; keterbatasan telah diungkapkan; shared changes tersinkronisasi dengan aman. Uji invitation replay/expiry, role matrix, IDOR, key access, rotation, dan collaborator sync.

## Kondisi penghentian dan persetujuan

Hentikan pekerjaan jika terdapat akses konten/key tanpa izin, Viewer dapat menulis, Editor dapat keluar dari scope, klaim revocation tidak benar, atau rotation gagal. Pemberian prompt ini mengotorisasi pelaksanaan Stage 05 setelah E2EE/sync dependency dan security review gate terpenuhi. Perubahan role/scope atau arsitektur fundamental di luar baseline harus dieskalasikan. Public links, role baru, commit, merge, dan deployment memerlukan persetujuan terpisah.