# Stage 07 — AI Workspace, Pemisahan Provider, dan Consent

**Status:** Prepared — Dependency-Gated. Prompt ini menjadi instruksi eksekusi untuk stage yang disebutkan ketika diberikan kepada AI coding agent. Tidak diperlukan persetujuan stage tambahan.

## Tujuan dan prasyarat

Mengimplementasikan AI Assistant, AI Editor, dan AI Agent dengan kendali pengguna, E2EE boundary, pemisahan Built-in AI/BYOK, serta transparansi biaya. Memerlukan AI consent boundary Stage 03 dan provider/privacy/cost contracts yang difinalisasi pada tahap desain sebelumnya.

## Baca terlebih dahulu

AI Workspace/Built-in AI/BYOK/privacy pada PRD; AI orchestration/provider/security pada Technical Architecture; AI consent pada UI/UX; ADR yang telah disetujui; serta QA security plan.

## Tugas

1. Implementasikan ketiga peran AI dalam ruang lingkup produk yang telah disetujui.
2. Pisahkan Built-in AI, BYOK, dan Development AI dalam credentials, routing, permissions, logs, settings, dan costs.
3. Amankan BYOK secrets; Owner/Admin/collaborators tidak boleh membacanya.
4. Implementasikan vendor-neutral provider/model adapters dan capability discovery.
5. Sebelum mengirim plaintext dari E2EE, tampilkan resource/context, provider, model, purpose, dan privacy impact; wajibkan explicit authorization.
6. Kirim hanya minimum context yang disetujui. Tidak boleh ada silent adjacent context, background decryption, plaintext logging/indexing/retry/fallback.
7. Minta renewed consent ketika recipient, purpose, atau scope berubah.
8. Tampilkan costs/usage. Pengguna produk boleh memilih model gratis atau berbayar dengan consent yang transparan; tidak boleh ada automatic paid fallback/billing.
9. Pertahankan document versions dan wajibkan confirmation sebelum AI melakukan perubahan material.
10. Lindungi sistem dari prompt injection, untrusted context, unauthorized tools, dan data exfiltration.

## Pengecualian ruang lingkup

Development AI tetap terpisah dan menerapkan free-first/Rp0 kecuali Owner menyetujui sebaliknya. AI tidak diwajibkan untuk penggunaan inti Notepad/Code Editor. API key yang telah dikonfigurasi bukan berarti pengguna telah menyetujui pengiriman konten.

## Kriteria penerimaan dan bukti

AI roles mematuhi permissions; Built-in AI/BYOK terpisah; BYOK secrets tetap privat; konten E2EE memerlukan scoped consent; consent yang ditolak/dibatalkan mencegah transfer; perubahan provider/model/scope memicu consent; perubahan dapat ditinjau dan dibatalkan. Uji network payloads, consent, secrets, fallback, prompt injection, tool authorization, dan cost controls.

## Kondisi penghentian dan persetujuan

Hentikan pekerjaan jika terjadi plaintext leakage, BYOK exposure, paid request/fallback tanpa persetujuan, tool execution tanpa izin, atau perubahan dokumen secara diam-diam. Pemberian prompt ini mengotorisasi pelaksanaan Stage 07 pada provider/cost scope yang telah dikonfigurasi dan disetujui oleh pemilik layanan terkait. Paid APIs/accounts, perubahan biaya, commit/push bila belum diotorisasi, merge, dan deployment memerlukan otorisasi terpisah.