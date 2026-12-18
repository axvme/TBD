# GitHub Actions Workflows

## Generate File URLs
Workflow: .github/workflows/list-urls.yml

Trigger: push ke main (mengabaikan FILE_URLS.txt) atau workflow_dispatch. Workflow menghasilkan URL raw dan halaman GitHub untuk file yang dilacak Git, lalu mengunggah FILE_URLS.txt sebagai artifact repository-file-urls dengan retensi 14 hari.

Governance: permissions hanya contents: read. Workflow tidak membuat commit, tidak melakukan push, dan tidak menulis ke main/branch lain. Penyimpanan permanen FILE_URLS.txt harus melalui review dan persetujuan Owner.