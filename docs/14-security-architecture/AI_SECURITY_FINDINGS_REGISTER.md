# AI Security Findings Register — Stage 03A Revision 7

**Status:** Internal AI Security Design Review Completed — Findings Pending Remediation.
**Date:** 2026-12-19
**Base commit:** `b71df97ab9c29c9c8ed68bb237364059237072a9` (branch `docs/cross-document-audit-2026-12`); review findings recorded on base `f0f814e572b81711570fb30f6075bce744c55c9e` (Revision 5), Medium findings remediated in Revision 6 (base `bb7cf09a4e032b28e6d939f62fb56a55badbffe4`), follow-up findings AI-06A/AI-09A remediated in Revision 7.
**Plan:** `AI_SECURITY_DESIGN_REVIEW_PLAN.md` §5
**Related:** `AI_SECURITY_DESIGN_REVIEW_REPORT.md`, `AI_SECURITY_REVIEW_CHECKPOINT.md`

**Batas kejujuran:** register ini adalah hasil review desain internal berbantuan AI. Ini **bukan** audit independen, bukan sertifikasi keamanan, dan bukan bukti implementasi aman. Tidak ada source code, dependency, schema, auth, atau IndexedDB yang diubah; Stage 03B belum dimulai.

## Ringkasan jumlah temuan per severity dan status

| Severity | OPEN | IN_PROGRESS | FIXED_PENDING_REVIEW | VERIFIED_RESOLVED | ACCEPTED_RISK | UNVERIFIED | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| Critical | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| High | 0 | 0 | 3 | 0 | 0 | 0 | 3 |
| Medium | 0 | 0 | 6 | 0 | 0 | 2 | 8 |
| Low | 0 | 0 | 1 | 0 | 0 | 2 | 3 |
| Informational | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| **Total** | **0** | **0** | **10** | **0** | **0** | **5** | **15** |

Tidak ada temuan Critical. Tiga temuan High (AI-01..AI-03) diperbaiki secara desain pada Revision 5; empat temuan Medium (AI-04, AI-05, AI-06, AI-09) diremediasi secara desain pada Revision 6; dua temuan lanjutan Medium (AI-06A, AI-09A) diremediasi secara desain pada Revision 7; AI-12 (Low) diperbaiki pada Revision 5. Kesepuluh temuan tersebut berstatus `FIXED_PENDING_REVIEW` (belum `VERIFIED_RESOLVED` karena belum ada implementasi/test dan belum ada review ulang kedua). AI-07, AI-08, AI-10, AI-11, dan AI-13 tetap `UNVERIFIED`. Tidak ada `VERIFIED_RESOLVED` maupun `ACCEPTED_RISK`. Karena masih ada temuan yang belum terverifikasi, status review tetap **Findings Pending Remediation**, bukan lulus.

## Temuan

### AI-01 — `wrap-rotation-retire` mode `reconciled` tidak membawa bukti checkpoint yang dapat diverifikasi

- **Severity:** High
- **Area review:** 7 — Inventory commitment, freshness, checkpoint, retention, retirement
- **Lokasi dokumen:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3, §8.8, §9; `KEY_LIFECYCLE_DESIGN.md` §7.6 (sebelum Revision 5)
- **Skenario eksploitasi:** Perangkat dengan capability `key.rotate` yang compromised (atau issuer yang keliru) menandatangani `wrap-rotation-retire` dengan `mode = reconciled` dan `unreconciledDevices = []`, padahal perangkat lain belum pernah menerbitkan checkpoint pasca-COMMIT atau masih memiliki objek `unreconciled`. Verifier hanya dapat memeriksa pernyataan `mode` di statement, bukan checkpoint yang mendasarinya. Client lain menerapkan retirement dan menghapus kunci privat/envelope epoch lama.
- **Dampak:** Objek yang dibuat offline dan belum direkonsiliasi kehilangan envelope epoch lama secara prematur → silent data loss. Ini melanggar gerbang retensi F-19 dan janji "tidak ada silent data loss".
- **Bukti/alasan teknis:** Statement `wrap-rotation-retire` hanya memuat `rotationId`, `epoch`, `retiredEpoch`, `inventorySetHash`, `mode`, `unreconciledDevices`. Syarat "semua perangkat aktif punya checkpoint pasca-COMMIT" tidak diikat ke hash objek checkpoint mana pun; `inventorySetHash` merujuk COMMIT (baseline/checkpoint pra-COMMIT), bukan checkpoint pasca-COMMIT. Verifier tidak memiliki bukti kriptografis yang dapat dicocokkan untuk `mode = reconciled`.
- **Rekomendasi:** Wajibkan field `reconciledCheckpoints[{deviceId, inventorySeq, inventoryCommitmentHash}]` untuk `mode = reconciled`, kosong untuk `user-forced`; tegaskan `inventorySetHash` = `inventorySetHash` COMMIT; verifier harus dapat mengambil dan memverifikasi setiap checkpoint pasca-COMMIT (descendent checkpoint efektif, `directorySeq >= commitSeq`, bukan rollback) dan manifest efektif COMMIT + repair mencakup seluruh entri aktifnya; gagal → fail-closed.
- **Status:** FIXED_PENDING_REVIEW
- **Tindak lanjut:** Revision 5 memperbarui `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3/§8.8/§9, `KEY_LIFECYCLE_DESIGN.md` §7.2/§7.6, `THREAT_MODEL.md` (T-43/T-49/T-51), `METADATA_INVENTORY.md`. Verifikasi ulang dan test implementasi diperlukan sebelum `VERIFIED_RESOLVED`.

### AI-02 — Issue ulang DRAFT rotasi berpotensi memakai ulang `rotationNonce`/`newPub` yang dilarang

- **Severity:** High
- **Area review:** 8 — Canonical chain, supersession, orphan suffix, reissue, replay
- **Lokasi dokumen:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.6a langkah 6; `KEY_LIFECYCLE_DESIGN.md` §7.4, §12.8 (sebelum Revision 5)
- **Skenario eksploitasi:** `D` (delegated) pada seq N memuat `wrap-rotation` DRAFT. Root-signed `R` menggantikan `D`; suffix orphan berisi DRAFT tersebut. Prosedur issue ulang menyatakan `body` "identik secara semantik"; implementasi dapat menyalin `rotationNonce` dan `newPub` dari orphan. §7.4 melarang pemakaian ulang `newPub` setelah abort dan mewajibkan keypair/`rotationNonce` baru. Bila DRAFT di-issue ulang dengan `newPub` yang pernah di-abort/bocor, key epoch penimpa dapat diketahui penyerang.
- **Dampak:** Keypair epoch wrapping yang pernah dianggap abort/bocor dipakai kembali → akses ke konten baru atau konflik state; setidaknya implementasi tidak deterministik.
- **Bukti/alasan teknis:** Pertentangan langsung antara "body identik secara semantik" (§8.6a) dan "draft baru wajib memakai rotationNonce + keypair E' baru; tidak boleh memakai ulang newPub yang pernah di-abort" (§7.4).
- **Rekomendasi:** Nyatakan eksplisit bahwa issue ulang `wrap-rotation` DRAFT wajib memakai `rotationNonce` dan `newPub` baru yang belum pernah dipakai serta baseline `inventoryCommitments` segar; bila tidak dapat → klasifikasi `conflicting` dan tidak di-issue ulang.
- **Status:** FIXED_PENDING_REVIEW
- **Tindak lanjut:** Revision 5 memperbarui §8.6a definisi "Re-issued statement" + langkah 6, dan `KEY_LIFECYCLE_DESIGN.md` §12.8 butir 4/5.

### AI-03 — Issue ulang `device-cert` dapat memperluas capability/`delegationDepth` atau mengganti kunci; bukti orphan asli tidak diwajibkan

- **Severity:** High
- **Area review:** 8 dan 10 — Canonical suffix recovery; delegation/authority
- **Lokasi dokumen:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.6a; `KEY_LIFECYCLE_DESIGN.md` §12.8 (sebelum Revision 5)
- **Skenario eksploitasi:** Root-signed `R` mengganti `D`. Suffix orphan berisi `device-cert` untuk perangkat B yang diterbitkan `D` dengan capability subset. Perangkat aktif lain dengan `device.enroll` meng-issue ulang cert untuk deviceId/kunci B dengan capability lebih luas (`device.revoke`, `key.rotate`) atau `delegationDepth` lebih tinggi, mengklaim "menyesuaikan field yang bergantung state". Kedua, statement `reissues` dapat dikirim tanpa byte statement orphan asli; verifier yang tidak memilikinya tidak dapat membuktikan target benar orphan `reissuable`, sehingga statement bisa diterima berdasarkan klaim server.
- **Dampak:** Eskalasi wewenang perangkat dan penerimaan statement reissue tanpa bukti; melanggar determinisme F-20 ("klasifikasi adalah fungsi murni dari byte statement + canonical prefix + fingerprint terpin").
- **Bukti/alasan teknis:** Tidak ada larangan eksplisit perluasan capability/depth atau penggantian kunci pada cert yang di-issue ulang; field `reissues` hanya menyebut hash target tanpa kewajiban menyertakan/mencocokkan byte asli.
- **Rekomendasi:** Cert issue ulang wajib mempertahankan `deviceId` + `deviceSignPub`/`deviceEncPub` dan capability/`delegationDepth` tidak lebih besar dari orphan asli (selain itu `conflicting`). Statement `reissues` wajib disertai bukti byte statement orphan asli yang hash-nya cocok; bila bukti tidak tersedia/dicocokkan → pending/fail-closed.
- **Status:** FIXED_PENDING_REVIEW
- **Tindak lanjut:** Revision 5 memperbarui §8.6a, `KEY_LIFECYCLE_DESIGN.md` §12.8, `THREAT_MODEL.md` T-52, dan `METADATA_INVENTORY.md` (revisi 5).

### AI-04 — Waiver offline tidak dapat membuktikan perangkat benar-benar tidak terjangkau

- **Severity:** Medium
- **Area review:** 7 — Inventory freshness, offline waiver, retention
- **Lokasi dokumen:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3, §8.5, §8.8, §8.10; `KEY_LIFECYCLE_DESIGN.md` §7.3 syarat 5, §7.6, §12.4 (sebelum Revision 6)
- **Skenario eksploitasi:** Issuer dengan `key.rotate` (compromised atau sekadar nakal) mencantumkan perangkat aktif yang sebenarnya online ke `offlineWaivers`, lalu commit dengan `retention-constrained`. Perangkat itu tidak memberi ACK; rotasi tertahan tanpa batas (`retained`) sampai pengguna memilih `user-forced`. Jika pengguna menolak, storage epoch lama menumpuk dan rotasi berikutnya terhambat; jika pengguna menyetujui `user-forced`, keputusan itu dipicu oleh klaim waiver yang salah.
- **Dampak:** DoS rotasi/penumpukan storage dan keputusan keamanan yang didasarkan pada klaim tidak terverifikasi. Tidak menyebabkan penghapusan data langsung karena `retention-constrained` melarang retirement otomatis.
- **Bukti/alasan teknis:** Kondisi waiver (b) "perangkat benar-benar tidak dapat dijangkau" adalah fakta jaringan yang tidak dapat dibuktikan secara kriptografis oleh perangkat lain. `offlineWaivers` hanya menyimpan `deviceId` + `reason` dari issuer bertanda tangan.
- **Rekomendasi:** Wajibkan perangkat yang ternyata online untuk menolak ACK bila melihat dirinya di `offlineWaivers`, menerbitkan checkpoint yang menunjukkan pandangan lebih baru, dan menampilkan peringatan ke sembilan perangkat lain; pertimbangkan bukti kedua (ACK/notifikasi perangkat aktif lain) sebelum `user-forced`. Saat ini mitigasi yang ada: `retention-constrained`, notifikasi UI, keputusan eksplisit pengguna, dan dicatat di chain.
- **Status:** FIXED_PENDING_REVIEW
- **Tindak lanjut (Revision 6):** waiver offline kini diperlakukan sebagai **pengecualian operasional bertanda tangan yang disetujui pengguna** setelah daftar perangkat terdampak dan konsekuensi retensi ditampilkan — bukan bukti keadaan jaringan; signature issuer tidak diklaim membuktikan unreachability. Waiver hanya menghasilkan commit `retention-constrained` dan tidak pernah mengotorisasi retirement/penghapusan envelope/key epoch lama. Perangkat yang ternyata online/aktif dapat menerbitkan objek bertanda tangan `TBD-WCHALLENGE-v1` (rotationId, inventorySeq/inventoryCommitmentHash, reason) yang mengubah rotasi menjadi `waiver-challenged`, memicu rekonsiliasi, dan memblokir `wrap-rotation-retire` `mode = reconciled` sampai selesai tanpa menghapus data/kunci otomatis. Waiver, challenge, rekonsiliasi, dan `user-forced` dipisahkan sebagai operasi terpisah. Diperbarui di `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3/§8.5/§8.8/§8.10/§9, `KEY_LIFECYCLE_DESIGN.md` §7.3–§7.4/§7.6/§12.4/§12.6, `THREAT_MODEL.md` T-43/T-49/T-51, `METADATA_INVENTORY.md`, acceptance criteria. Verifikasi ulang dan test implementasi (skenario perangkat online keliru di-waive) diperlukan sebelum `VERIFIED_RESOLVED`.

### AI-05 — Rotasi dapat macet (recovery/availability deadlock) bila issuer DRAFT tidak dapat berlanjut

- **Severity:** Medium
- **Area review:** 13 — Sinkronisasi, partial failure, crash recovery; 7 — rotation lifecycle
- **Lokasi dokumen:** `KEY_LIFECYCLE_DESIGN.md` §7.1, §7.4, §12.4; `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3, §8.5 (sebelum Revision 6)
- **Skenario eksploitasi:** Perangkat issuer DRAFT menjadi offline permanen atau dicabut sebelum commit; server menahan checkpoint/commitment perangkat lain; DRAFT tidak bisa di-commit (checkpoint tidak lengkap) dan tidak bisa di-abort sampai `expiresAt` lewat. Bila `expiresAt` default belum ditetapkan ADR, jendela macet bisa panjang dan epoch aktif tidak dapat maju. Server dapat memperpanjang kondisi ini dengan terus menahan objek.
- **Dampak:** Rotasi wrap epoch tertahan (DoS); data tidak hilang tetapi tujuan keamanan (membatasi perangkat compromised) tertunda.
- **Bukti/alasan teknis:** `DRAFT → ABORTED` hanya oleh issuer DRAFT, root, atau `key.rotate` setelah `expiresAt`; commit membutuhkan ACK semua perangkat aktif atau waiver eksplisit; server tidak wajib menyajikan objek. Tidak ada mekanisme pengganti DRAFT yang disepakati selain menunggu expiry/abort.
- **Rekomendasi:** Tetapkan default `expiresAt` (usulan 24 jam) di ADR; pertimbangkan abort oleh `key.rotate` setelah expiry tanpa menunggu server; tampilkan status macet yang dapat ditindaklanjuti. Diremediasi Revision 6: abort oleh root/perangkat aktif `key.rotate` kapan pun selama DRAFT efektif, race deterministik, expiry kebijakan liveness; residual availability server withholding tetap dicatat.
- **Status:** FIXED_PENDING_REVIEW
- **Tindak lanjut (Revision 6):** `wrap-rotation-abort` dapat ditandatangani root atau perangkat aktif ber-`key.rotate` (issuer DRAFT atau perangkat aktif lain) kapan pun selama DRAFT masih efektif dan belum ada COMMIT canonical, dengan `rotationId` = `statementHash` DRAFT tepat dan konfirmasi pengguna — issuer offline/hilang/dicabut bukan satu-satunya pihak yang dapat menghentikan rotasi. `expiresAt` dipertahankan hanya sebagai kebijakan liveness/operasional (bukan bukti kriptografis; jam tidak tepercaya bukan satu-satunya dasar keamanan). Resolusi race DRAFT/ABORT/COMMIT deterministik berdasarkan canonical chain (terminal valid paling awal menang; konflik seq sama: root-signed menang, selain itu fail-closed). `rotationNonce`/`newPub` tidak pernah dipakai ulang setelah ABORT; abort tidak menghapus envelope/key epoch/inventory lama. Crash saat pembatalan idempoten (journal + chain menang). Diperbarui di `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3/§8.5/§9, `KEY_LIFECYCLE_DESIGN.md` §7.1/§7.3–§7.4/§7.6/§12.4/§12.6, `THREAT_MODEL.md` T-35/T-43/T-47/T-49/T-51, metadata, acceptance criteria. Skenario uji ditambahkan (issuer offline permanen, issuer dicabut, server menahan DRAFT, ABORT bersaing COMMIT, crash saat pembatalan); test implementasi Stage 03B diperlukan sebelum `VERIFIED_RESOLVED`.

### AI-06 — Determinisme “evidence sama → state sama” tidak mencegah split-view/withholding pandangan berbeda

- **Severity:** Medium
- **Area review:** 5 dan 9 — initial trust, split-view, recovery
- **Lokasi dokumen:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.6a (server menahan `R`), §8.8, §8.10; `KEY_LIFECYCLE_DESIGN.md` §12.4 kasus 5/6/11; `THREAT_MODEL.md` T-44/T-48/T-52 (sebelum Revision 6)
- **Skenario eksploitasi:** Server menyajikan cabang `D` + suffix ke perangkat A dan root-signed `R` ke perangkat B. Masing-masing memverifikasi bukti yang ada dan mencapai state berbeda. Perbedaan baru terdeteksi bila pengguna membandingkan head/`orphanedBranches` lewat SAS/kanal lain. Tidak ada pertukaran evidence otomatis; key transparency belum ada.
- **Dampak:** Dua perangkat dapat memakai epoch/wrapPub berbeda sampai evidence bertemu; objek baru di salah satu cabang tidak dapat dibaca perangkat lain, atau `reissues` ganda/konflik.
- **Bukti/alasan teknis:** Prosedur saat ini hanya menetapkan state sama **setelah** evidence sama; deteksi split-view bergantung perbandingan manual head. Key transparency secara eksplisit hanya rencana.
- **Rekomendasi:** Tetap diungkap sebagai residual risk (T-44/T-52); tetapkan mekanisme pertukaran evidence minimal (mis. kirim `orphanedBranches`/`reissuesLog` saat SAS/pertemuan) atau keputusan acceptance risiko tertulis. Jangan mengklaim split-view terdeteksi penuh.
- **Status:** FIXED_PENDING_REVIEW
- **Tindak lanjut (Revision 6):** ditambahkan objek signed chain head `TBD-HEAD-v1` (account identity, `rootFingerprint`, `lastSeq`, `lastHeadHash`, hash cabang orphan/reissue, `evidenceDigest`) yang ditukar pada setiap sinkronisasi normal dan saat perangkat offline kembali online; selisih head yang tidak dapat dijelaskan memicu split-view warning; evidence bertentangan disimpan tanpa menimpa/menghapus cabang; operasi sensitif (trust/enrollment/revocation/key rotation/retire/root-recovery rotation) diblokir selama konflik; setelah evidence lengkap tersedia jalankan canonical chain selection + replay deterministik (§8.6/§8.6a); prosedur evidence exchange saat reconnect ditetapkan (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.10, `KEY_LIFECYCLE_DESIGN.md` §12.4 kasus 11). Residual split-view tetap dicatat: server dapat menahan head/evidence; perangkat yang tidak pernah bertemu/bertukar bukti dapat berpandangan berbeda; key transparency tetap peningkatan terpisah (bukan kemampuan MVP). Diperbarui di `THREAT_MODEL.md` T-44/T-48/T-52 dan acceptance criteria. Verifikasi ulang dan test implementasi diperlukan sebelum `VERIFIED_RESOLVED`.

### AI-06A — Signed chain head `TBD-HEAD-v1` tidak memiliki freshness challenge; replay head lama tidak terdeteksi

- **Severity:** Medium
- **Area review:** 5 dan 9 — initial trust, split-view, replay; 14 — implementability/testability
- **Lokasi dokumen:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.10, §9; `KEY_LIFECYCLE_DESIGN.md` §12.4 kasus 11, §12.6; `THREAT_MODEL.md` T-44/T-48/T-52 (sebelum Revision 7)
- **Skenario eksploitasi:** Server jahat atau penyerang jaringan menyimpan `TBD-HEAD-v1` lama (mis. `lastSeq` lebih kecil atau dari sesi sebelum perangkat lain maju) lalu menyajikannya berulang saat sync/reconnect. Signature valid, root fingerprint cocok, perangkat masih aktif, sehingga penerima memperlakukannya sebagai bukti pandangan terkini perangkat lain. Server juga dapat menyajikan response/head lama untuk perangkat yang sedang offline sehingga seolah-olah perangkat itu menjawab. `generatedAt` dapat dipalsukan/direplay dan jam perangkat tidak tepercaya.
- **Dampak:** Replay head lama menutupi withholding/split-view atau memicu perbandingan/evidence exchange yang salah; perangkat mengira perangkat lain menjawab padahal tidak; keputusan trust/split-view didasarkan pada bukti basi.
- **Bukti/alasan teknis:** `TBD-HEAD-v1` hanya memuat `generatedAt` + signature; tidak ada nonce dari requester, tidak ada `challengeId`, tidak ada single-use state, dan head tidak mengikat permintaan terbaru.
- **Rekomendasi:** Wajibkan challenge-response: requester membuat nonce 32 byte acak baru dan challenge terikat account/requester/target/protokol; target menandatangani head yang mencakup challenge; response mengikat `lastSeq`, `lastHeadHash`, `rootFingerprint`, device identity, digest orphan/reissue; single-use + expiry operasional; response lama ditolak; perangkat tidak menjawab bukan head terbaru; bukti lama tetap disimpan; jangan klaim mencegah withholding/split-view.
- **Status:** FIXED_PENDING_REVIEW
- **Tindak lanjut (Revision 7):** ditambahkan `TBD-HEAD-REQ-v1` (requester: `challengeNonce` 32 byte CSPRNG baru, `challengeId`, `requesterDeviceId`/`KeyId`, `targetDeviceId`/`KeyId`, `suite`, `expiresAt`, signature) dan `TBD-HEAD-RESP-v1` (target: `challengeId`/`challengeNonce`, account/requester/target identity, `rootFingerprint`, `lastSeq`, `lastHeadHash`, hash orphan/reissue, `evidenceDigest`, `respondedAt`, signature) di `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.10 + §9. `TBD-HEAD-v1` dipertahankan hanya sebagai bukti ambient/audit/forensik dan **bukan** bukti kesegaran. Response hanya sah bila cocok challenge aktif yang belum `used`/kedaluwarsa; response lama dengan nonce berbeda, response dari perangkat/akun/requester lain, response tertukar/duplikat ditolak; perangkat tidak menjawab atau response ditahan server → status `unavailable`/`incomplete-evidence`, bukan head terbaru; reconnect mengulang challenge baru; bukti head lama tetap disimpan. Diperbarui di `KEY_LIFECYCLE_DESIGN.md` §12.1/§12.4/§12.6/§17/§18, `THREAT_MODEL.md` T-44/T-48/T-52, `METADATA_INVENTORY.md`, acceptance criteria, dan test mapping. Residual: server tetap dapat menahan request/response/evidence; perangkat yang tidak pernah bertukar bukti dapat berpandangan berbeda; key transparency tetap rencana. Verifikasi ulang dan test implementasi (replay, old nonce, swapped response, withheld response, offline device, reconnect) diperlukan sebelum `VERIFIED_RESOLVED`.

### AI-07 — Verifikasi fingerprint root dan SAS bergantung pada perilaku pengguna; belum ada bukti UI/implementasi

- **Severity:** Medium
- **Area review:** 5 — Initial trust, TOFU, server key substitution; 14 — Implementability/testability
- **Lokasi dokumen:** `KEY_LIFECYCLE_DESIGN.md` §5.2, §10.1, §12.1–§12.3; `THREAT_MODEL.md` T-03/T-05/T-45
- **Skenario eksploitasi:** Server jahat menyajikan `account-genesis`/root fingerprint palsu ke perangkat baru atau collaborator. Pengguna melewati perbandingan out-of-band/SAS (mis. menekan “lanjut” tanpa mencocokkan). Perangkat mem-pin root palsu; seluruh envelope dapat diarahkan ke penyerang. Untuk enrollment, SAS 10 digit (≈33 bit) dapat ditebak/di-brute-force bila tidak ada rate limit/expiry.
- **Dampak:** Kompromi total akun pada kondisi pengguna melewati verifikasi (TOFU residual yang diungkap).
- **Bukti/alasan teknis:** Desain mengandalkan perbandingan manusia; dokumen belum menetapkan apa yang terjadi bila pengguna melewati verifikasi selain “TOFU residual”. SAS 33 bit memadai untuk pertukaran interaktif dengan expiry/single-use, tetapi parameter rate limit/expiry belum konkret.
- **Rekomendasi:** Tetapkan kebijakan UI yang memblokir enrollment/collaborator wrapping sampai verifikasi fingerprint/SAS eksplisit (atau tandai risiko TOFU dengan jelas); tetapkan expiry/rate limit SAS dan satu test negatif untuk “pengguna melewati verifikasi”.
- **Status:** UNVERIFIED
- **Tindak lanjut:** Bukti yang diperlukan: test enrollment/collaborator dengan fingerprint salah/dilewati dan SAS expired/replay (Stage 03B/05).

### AI-08 — Canonical JSON dan domain hash belum memiliki test vector silang; interoperabilitas belum terbukti

- **Severity:** Medium
- **Area review:** 14 — Implementability, deterministic behavior, testability, interoperability
- **Lokasi dokumen:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.2–§8.3, §11 butir 10; `KEY_LIFECYCLE_DESIGN.md` §17
- **Skenario eksploitasi:** Dua implementasi (libsodium dan noble, atau client berbeda) menghasilkan byte canonical JSON berbeda untuk statement/commitment/ack — mis. urutan key `reissues`, encoding integer, urutan array, atau domain label `TBD-REWRAP-*`/`TBD-INV-*`/`TBD-INVSET-v1`. Signature/hash gagal diverifikasi atau, lebih buruk, dua perangkat menafsirkan field berbeda sehingga klasifikasi orphan/reissue berbeda.
- **Dampak:** Statement/hash interoperabilitas gagal; potensi state divergence pada batch/deployment berbeda.
- **Bukti/alasan teknis:** Definisi byte-level sudah diperinci, tetapi tidak ada test vector yang disepakati dan tidak ada implementasi/referensi di repository (Stage 03A dokumentasi saja). Review tidak dapat membuktikan kecocokan lintas library.
- **Rekomendasi:** Wajibkan test vector baku (JSON hex/hash) untuk statement seluruh tipe (termasuk `supersedes`/`reissues`), `statementHash`, manifest hash, ack hash, inventory commitment hash, `inventorySetHash`, hash `wrap-rotation-retire`, dan hasil `TBD-ACK-v1`/`TBD-INV-v1`; jalankan lintas libsodium ↔ noble sebelum Stage 03B acceptance.
- **Status:** UNVERIFIED
- **Tindak lanjut:** Bukti yang diperlukan: test vector + hasil uji lintas library (Stage 03B).

### AI-09 — Batas ukuran statement/array/snapshot belum konkret; risiko DoS parsing/penyimpanan

- **Severity:** Medium
- **Area review:** 14/13 — Implementability, partial failure, DoS
- **Lokasi dokumen:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.2, §8.7, §8.8, §8.9; `KEY_LIFECYCLE_DESIGN.md` §7.5, §17 (sebelum Revision 6)
- **Skenario eksploitasi:** Penyerang/server menyajikan `TBD-INV-v1` dengan ribuan entri, statement dengan `supersedes`/`reissues` sangat panjang, atau `orphanedBranches`/`reconciledCheckpoints`/`unreconciledDevices` besar. Client mem-parse/verifikasi tanpa batas sehingga memori/CPU habis (DoS) atau transaksi lokal gagal.
- **Dampak:** DoS perangkat; rotasi macet; storage membengkak. Tidak membocorkan plaintext.
- **Bukti/alasan teknis:** Field/array dinyatakan “dibatasi ADR” tetapi tidak ada angka konkret maupun perilaku penolakan yang ditetapkan; batas 1024 byte `lp32` hanya untuk tiap field ID.
- **Rekomendasi:** Tetapkan angka maksimum (jumlah entri snapshot, panjang `supersedes`/`reissues`, ukuran statement total, jumlah `reconciledCheckpoints`/`unreconciledDevices`) dan perilaku fail-closed + pesan error; tambahkan test batas (penting untuk Stage 03B).
- **Status:** FIXED_PENDING_REVIEW
- **Tindak lanjut (Revision 6):** ditetapkan tabel konstanta protokol berversi `TBD-LIMITS-v1` (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.9): `MAX_STATEMENT_BYTES = 262144`, `MAX_STATEMENT_PAYLOAD_BYTES = 196608`, `MAX_ENVELOPE_HEADER_BYTES = 8192`, `MAX_SUPERSEDES = 16`, `MAX_REISSUES = 32`, `MAX_ACTIVE_DEVICES = 32`, `MAX_INVENTORY_ENTRIES = 4096`, `MAX_INVENTORY_SNAPSHOT_BYTES = 1048576`, `MAX_MANIFEST_ENTRIES = 16384`, `MAX_PAGE_BYTES = 65536`, `MAX_PAGE_ITEMS = 256`, `MAX_STRUCTURE_DEPTH = 8`, `MAX_EVIDENCE_BUNDLE_BYTES = 16777216` — nilai awal konservatif/provisional dengan alasan dan konsekuensi. Inventory/manifest/evidence besar diangkut dengan paginasi berhash (page hash berantai, verifikasi tiap bagian + snapshot utuh). Perilaku wajib: tolak sebelum alokasi/parsing berlebih, fail-closed, tanpa pemotongan array/snapshot diam-diam, snapshot parsial tidak diterima sebagai inventory lengkap, data lokal tidak dihapus karena kegagalan parsing/ukuran. Batas dirujuk konsisten di dokumen lain (`KEY_LIFECYCLE_DESIGN.md` §7.1/§7.5/§7.6/§17, `THREAT_MODEL.md` T-33/T-43/T-49/T-51, `METADATA_INVENTORY.md`, acceptance criteria). Validasi benchmark/uji batas Stage 03B diperlukan sebelum `VERIFIED_RESOLVED`.

### AI-09A — Batas kapasitas inventory per-device dan manifest global tidak konsisten; deduplikasi dan binding paginasi tidak ditetapkan

- **Severity:** Medium
- **Area review:** 7 dan 14 — inventory commitment, manifest completeness, protocol capacity/DoS
- **Lokasi dokumen:** `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.3, §8.7, §8.9; `KEY_LIFECYCLE_DESIGN.md` §7.1, §7.3, §7.5; `THREAT_MODEL.md` T-33/T-49/T-51 (sebelum Revision 7)
- **Skenario eksploitasi:** 32 perangkat aktif (`MAX_ACTIVE_DEVICES`) masing-masing menerbitkan snapshot unik hingga 4096 entri (`MAX_INVENTORY_ENTRIES` sebelum Revision 7) → gabungan teoretis 131072 entri berbeda, jauh di atas `MAX_MANIFEST_ENTRIES = 16384`. Manifest lengkap terhadap seluruh commitment tidak mungkin; implementasi dapat gagal commit/rotasi atau, lebih buruk, memotong/menghilangkan entri agar manifest muat sehingga kelengkapan palsu. Entri yang sama di beberapa perangkat tidak memiliki aturan deduplikasi sehingga hash manifest dapat berbeda antarperangkat. Page snapshot/manifest/evidence hanya mengikat indeks/offset/hash tanpa binding ke snapshot/versi/hash yang sama sehingga page dari snapshot atau versi lain dapat dicampur.
- **Dampak:** Rotasi tidak dapat dibuktikan lengkap atau objek terlewat (silent data loss), perangkat tidak konvergen pada manifest hash yang sama, atau DoS parsing/penyimpanan; manifest parsial dapat diperlakukan sebagai lengkap.
- **Bukti/alasan teknis:** Batas per-device 4096 dan manifest global 16384 dinyatakan tanpa relasi; tidak ada aturan deduplikasi/konflik; perilaku saat batas global tercapai tidak ditetapkan; binding page tidak memuat identitas snapshot/manifest; `MAX_EVIDENCE_BUNDLE_BYTES` tidak jelas apakah memuat snapshot.
- **Rekomendasi:** Bedakan batas per-device dan global akun; definisikan deduplikasi deterministik per `(keyId, keyVersion)`/`entryHash` dan konflik; tetapkan batas global yang mengikat dan tidak bertentangan dengan worst-case; pastikan semua page terikat snapshot/version/hash yang sama; manifest/snapshot parsial tidak lengkap; batas tercapai → penolakan aman, tanpa hapus data, pesan yang dapat ditindaklanjuti; hubungkan dengan `MAX_PAGE_ITEMS`/`MAX_PAGE_BYTES`/`MAX_INVENTORY_SNAPSHOT_BYTES`/`MAX_EVIDENCE_BUNDLE_BYTES`/`MAX_STATEMENT_BYTES`.
- **Status:** FIXED_PENDING_REVIEW
- **Tindak lanjut (Revision 7):** `TBD-LIMITS-v1` (`CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` §8.9) kini membedakan `MAX_INVENTORY_ENTRIES_PER_DEVICE = 4096` dan `MAX_INVENTORY_SNAPSHOT_BYTES = 1048576` (per-device) dari `MAX_ACCOUNT_INVENTORY_ENTRIES = 16384` dan `MAX_MANIFEST_ENTRIES = 16384` (global akun). Worst-case 32 × 4096 = 131072 **tidak diizinkan** karena batas global 16384 mengikat dan eksplisit. Deduplikasi deterministik: identitas `(keyId, keyVersion)`, `entryHash` identik di-collapse, pasangan sama dengan isi/`state` berbeda → konflik fail-closed, himpunan unik diurutkan naik `entryHash`. Manifest = entri `active` unik himpunan efektif, ≤ 16384 (hash list 512 KiB, ≤ 64 page 256 item). Paginasi memakai binding identik di semua page (`streamType`, `accountId`, `bindingHash`, `deviceId`/`inventorySeq` atau `rotationId`/`directorySeq`/`directoryHeadHash` atau `evidenceDigest`, `totalItems`, `totalBytes`) + domain `TBD-INV-PAGE-v1`/`TBD-MANIFEST-PAGE-v1`/`TBD-EVIDENCE-PAGE-v1`; page dari snapshot/versi/hash lain ditolak; manifest/snapshot parsial tidak pernah lengkap; pagination tidak mengubah manifest hash. Batas global tercapai → DRAFT/COMMIT/manifest ditolak sebelum alokasi/parsing, tanpa pemotongan/penghapusan data, UI menampilkan batas/perangkat/entri terdampak dan tindakan eksplisit pengguna; waiver tidak menambah kapasitas. Diperbarui di `KEY_LIFECYCLE_DESIGN.md` §7.1/§7.3/§7.5/§12.6/§17/§18, `THREAT_MODEL.md` T-33/T-49/T-51, `METADATA_INVENTORY.md`, dan acceptance criteria. Validasi benchmark/uji batas Stage 03B diperlukan sebelum `VERIFIED_RESOLVED`.

### AI-10 — Perlindungan lokal, CSP, dan PWA update trust masih desain; belum dapat diverifikasi

- **Severity:** Low
- **Area review:** 12 — Metadata leakage, XSS, CSP, PWA, local key protection, browser storage
- **Lokasi dokumen:** `THREAT_MODEL.md` §1, §6.4, §7; `METADATA_INVENTORY.md` §1
- **Skenario eksploitasi:** XSS melalui konten impor/Markdown/HTML atau extension berbahaya membaca plaintext/key saat unlocked; service worker lama/malicious menyajikan bundle modifikasi. Kondisi aktual Stage 02: konten plaintext di IndexedDB/localStorage, CSP client belum ada, PWA belum ada.
- **Dampak:** Kebocoran konten/kunci di perangkat yang unlocked atau terkompromi; ini keterbatasan platform yang diungkap, bukan jaminan yang dapat ditutup desain saja.
- **Bukti/alasan teknis:** Tidak ada perubahan source pada Revision 5; mitigasi CSP/PWA/lock lokal baru berupa persyaratan Stage 03B. Review desain tidak dapat membuktikan ketahanannya.
- **Rekomendasi:** Pertahankan sebagai persyaratan implementasi Stage 03B dengan test XSS/CSP/SW; jangan klaim perlindungan terhadap perangkat compromised.
- **Status:** UNVERIFIED
- **Tindak lanjut:** Bukti yang diperlukan: implementasi CSP/lock lokal/SW + test (stage PWA/03B).

### AI-11 — Batas consent AI dan isolasi BYOK belum dapat dinilai (Stage 07)

- **Severity:** Low
- **Area review:** 11 — AI plaintext access, consent, provider transmission, logs, indexing, analytics
- **Lokasi dokumen:** `THREAT_MODEL.md` T-08/T-23/T-27; `METADATA_INVENTORY.md` §2.4
- **Skenario eksploitasi:** Transmisi plaintext ke AI provider tanpa consent/melebihi scope, retry/fallback background, logging prompt, atau BYOK key masuk context. Saat ini AI belum ada (`AiProviderAdapter` kontrak saja).
- **Dampak:** Kebocoran konten/rahasia pengguna ke provider/log.
- **Bukti/alasan teknis:** Desain consent ada sebagai kontrak; tidak ada kode/implementasi yang dapat direview pada Stage 03A.
- **Rekomendasi:** Wajibkan review implementasi/test Stage 07 (network/log/queue inspection) sebelum mengklaim batas consent terpenuhi; jangan menyatakan isolation BYOK sudah terverifikasi.
- **Status:** UNVERIFIED
- **Tindak lanjut:** Bukti yang diperlukan: implementasi Stage 07 + test SEC-10..14.

### AI-12 — Inkonsistensi dokumentasi grace-period retirement dan nama review plan (sebelum Revision 5)

- **Severity:** Low
- **Area review:** 1/14 — Konsistensi dokumentasi dan ketertelusuran
- **Lokasi dokumen:** `THREAT_MODEL.md` T-42/T-43/T-49 (wording lama), `STAGE_03_E2EE.md`, `PROJECT_INDEX.md`, checkpoint, nama file review plan
- **Skenario eksploitasi:** Implementator membaca T-43/T-49 lama yang menyebut masa tenggang sebagai syarat retirement dan menganggap commit sukses otomatis mengizinkan retirement; dokumen lain masih merujuk file `INDEPENDENT_SECURITY_REVIEW_PLAN.md` yang sudah diganti.
- **Dampak:** Implementasi retirement prematur atau referensi dokumen rusak; bukan eksploitasi kriptografis langsung, tetapi dapat menyebabkan kehilangan data.
- **Bukti/alasan teknis:** T-43/T-49 sebelum Revision 5 masih memuat “(commit valid, kelengkapan terbukti, masa tenggang, tanpa repair/konflik, ack/waiver)”; T-42 menyebut “epoch lama di-retire hanya setelah commit”; nama review plan diusulkan berubah.
- **Rekomendasi:** Selaraskan seluruh referensi ke aturan Revision 4/5: masa tenggang hanya minimum wait dan tidak memicu retirement; retirement hanya lewat `wrap-rotation-retire`; rename review plan dan perbarui seluruh referensi.
- **Status:** FIXED_PENDING_REVIEW
- **Tindak lanjut:** Revision 5 memperbarui T-42/T-43/T-47/T-49/T-51/T-52, rename ke `AI_SECURITY_DESIGN_REVIEW_PLAN.md`, dan menyelaraskan dokumen aktif/index/checkpoint.

### AI-13 — Review desain tidak membuktikan keamanan implementasi; seluruh mitigasi belum diuji

- **Severity:** Informational
- **Area review:** 1 — Threat model dan trust boundaries / batas verifikasi
- **Lokasi dokumen:** seluruh dokumen `docs/14-security-architecture/`; `STAGE_03_E2EE.md`
- **Skenario eksploitasi:** Bukan serangan tunggal; risiko adalah pengambilan keputusan berdasarkan dokumen seolah-olah itu bukti keamanan (mis. menganggap libsodium/Ed25519/AEAD otomatis aman, atau menganggap review AI sebagai audit independen).
- **Dampak:** Klaim keamanan berlebihan; implementasi cacat lolos tanpa test; pengguna salah menilai perlindungan.
- **Bukti/alasan teknis:** Stage 03A hanya dokumentasi; tidak ada kode/dependency/test. Semua mitigasi berlabel “desain”. Audit library yang dikutip (libsodium C 2017, noble 2022/2024) bukan audit protokol/integrasi ini dan bukan audit rilis terbaru.
- **Rekomendasi:** Pertahankan label “desain/belum terverifikasi”; jangan memakai istilah independent audit/security certification; jalankan test SEC-01..SEC-25 + sub-test revisi di Stage 03B; dokumentasikan keterbatasan AI review di laporan.
- **Status:** UNVERIFIED
- **Tindak lanjut:** Bukti yang diperlukan: implementasi + test + bukti inspection Stage 03B; untuk review ini cukup sebagai disclosure.
