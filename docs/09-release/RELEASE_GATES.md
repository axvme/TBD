# Release Gates

Each gate requires evidence and Pass/Fail/Blocked/Not Verified status.

| Gate | Evidence | Failure impact |
|---|---|---|
| Product scope | PRD traceability and acceptance | Block |
| E2EE | Ciphertext inspection, key/device/recovery/rotation tests | Critical block |
| Privacy | Metadata inventory, AI consent, no plaintext leakage | Critical block |
| Auth/permission | Session, ownership, Viewer/Editor, admin separation | Critical block |
| Sync | Multi-device, offline queue, idempotency, conflict/no-loss | Critical block |
| Collaboration | Invite, role, revoke, key rotation | Block |
| External storage | Live tests for four providers and two modes | MVP block |
| BYOK | Secret isolation and no unauthorized paid fallback | Critical block |
| Backup/restore | Encrypted backup and integrity verification | Block |
| Operations | Deployment, incident response, rollback rehearsal | Block |
| Governance | Owner approvals, cost disclosure, release notes | Block |

No gate passes based only on documentation, mocks, or unexecuted plans. Critical security/data-integrity issues block release.