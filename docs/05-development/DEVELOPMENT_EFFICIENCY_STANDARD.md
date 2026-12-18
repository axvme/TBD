# Development Efficiency Standard

Berlaku untuk Development AI, coding agents, reviewer, dan developer; tidak membatasi pilihan Product AI.

## Context Budget
Estimasi kebutuhan konteks per tugas berdasarkan kompleksitas, dependency, risiko, dan acceptance criteria. Ini panduan, bukan hard cap. Perluas konteks jika dibutuhkan untuk correctness, threat model, edge cases, atau keamanan. Jangan hentikan investigasi berisiko hanya karena anggaran awal tercapai.

## Dependency-aware Reading
Gunakan PROJECT_INDEX dan onboarding untuk menemukan dokumen otoritatif. Baca dokumen serta dependency yang relevan, bukan seluruh repository otomatis. Perluas pembacaan bila ditemukan konflik atau risiko lintas modul.

## Change-based Context
Mulai dari checkpoint terakhir yang terverifikasi. Prioritaskan diff, commit, perubahan sejak checkpoint, hasil tes yang masih valid, dan blocker aktif. Jangan mengulang analisis/tes yang belum terdampak; verifikasi ulang bila kode, dependency, environment, atau asumsi berubah.

## Compact Handoff
Catat task/status, keputusan/requirements, branch/base/current commit, file dibuat/diubah, implementasi selesai/tertunda, tes dan hasil, risiko/blocker, approvals granted/pending, serta next action spesifik. Ringkas tetapi jangan hilangkan risiko.

## Model Routing
Pilih model berdasarkan kompleksitas dan risiko, bukan token saja. Gunakan reasoning/reviewer yang lebih kuat untuk kriptografi/E2EE, security/privacy, auth/permissions, sync/concurrency/conflict, data loss/migration, backup/recovery, dan release. Jangan mengandalkan satu model untuk menyetujui sendiri perubahan berisiko tinggi.

## Request Efficiency
Batch operasi independen, gunakan kembali hasil valid, query terarah, hindari scan/API/tool duplikat, dan lanjutkan pagination hanya dengan cursor yang sah. Efisiensi tidak boleh mengurangi verifikasi.

## Risk-based Testing
Crypto, auth, permission, sync, storage, backup, migration, dan data-loss membutuhkan pengujian menyeluruh. Token/request saving bukan alasan mengurangi tes keamanan atau integritas data.

## Governance
Pisahkan approval scope, file edits, branch operations, commit, merge, deployment, dan biaya. Persetujuan satu tindakan tidak mencakup yang lain. Jangan menulis ke main, commit, merge, deploy, atau mengaktifkan layanan berbayar tanpa otorisasi eksplisit yang sesuai.

## Definition of Done
Acceptance terpenuhi; tes sesuai risiko lulus; security/privacy/data integrity terjaga; dokumen/checkpoint relevan diperbarui; status dan bukti dilaporkan jujur; repository state dan approvals diverifikasi.