# Deployment Guide

## Preconditions
Approved release candidate and Owner approval; verified CI artifact/commit; environment config reviewed; secrets in secret manager; migrations tested; encrypted backup and restore verified; mandatory security/sync/collaboration/provider gates passed; cost impact approved.

## Procedure
1. Confirm environment, branch, commit, artifact digest, and window.
2. Confirm health and maintenance requirements.
3. Take encrypted backup and verify integrity/recovery.
4. Apply tested backward-compatible migrations.
5. Deploy immutable artifact using approved mechanism.
6. Smoke-test auth, Notepad, Code Editor, E2EE round trip, sync, collaboration permissions, provider access, AI consent, and export.
7. Monitor privacy-safe telemetry; never log plaintext or secrets.
8. Stop and follow rollback plan if a critical gate fails.
9. Record artifact, commit, migration, approvals, tests, outcome.

Separate environments and least privilege. This guide does not itself authorize deployment or paid resources.