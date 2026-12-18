# Test Matrix

Status values: Not Run / Pass / Fail / Blocked / N/A. Every executed test records build/commit, environment, test data, tester, date, and evidence reference. A Pass requires actual execution and review; a plan or mock is not evidence of live provider support.

| Test ID | Requirement trace | Domain | Scenario / minimum coverage | Test level | Severity |
|---|---|---|---|---|---|
| T01 | PRD-SEC-01 | Auth/isolation | Account ownership, session expiry, IDOR, cross-user read/write denial | Integration/Security | Blocker |
| T02 | PRD-E2EE-01 | Content encryption | Each in-scope content type encrypted before storage; inspect DB/object store/API payload | Security | Blocker |
| T03 | PRD-E2EE-02 | Key lifecycle | Device enrollment, wrong device, wrapped keys, rotation, revocation, recovery/lost recovery material | Security/E2E | Blocker |
| T04 | PRD-E2EE-03 | Metadata | Inventory titles, filenames, snippets, indexes, logs, telemetry, backups; verify minimization/no plaintext leakage | Security | Blocker |
| T05 | PRD-E2EE-04 | AI boundary | Consent denied/approved, scope narrowing, provider/model change, retry/fallback, cancel, no plaintext logs | Security/E2E | Blocker |
| T06 | PRD-SYNC-01 | Local-first | Offline edits, reload/crash recovery, local persistence, queue survives restart | E2E/Recovery | Blocker |
| T07 | PRD-SYNC-02 | Cross-device sync | Same-account multi-device upload/download and acknowledgement-driven status | Integration/E2E | Blocker |
| T08 | PRD-SYNC-03 | Idempotency/conflict | Duplicate/replayed operations, stale versions, concurrent edits, partial failure, keep-both/merge | Integration | Blocker |
| T09 | PRD-COLLAB-01 | Invitations | Valid/expired/revoked invite, recipient binding, unauthorized invite acceptance | Security/E2E | Blocker |
| T10 | PRD-COLLAB-02 | Roles | Viewer read-only; Editor scoped write; Owner membership; IDOR/role escalation denied | Security | Blocker |
| T11 | PRD-COLLAB-03 | Key revocation | Per-resource key envelopes, remove member, rotate future key, historical copy limitation | Security | Blocker |
| T12 | PRD-EXT-01 | Google Drive | OAuth scopes, Encrypted Workspace Storage ciphertext, General External File Access, expiry/revoke/conflict | Live integration | Blocker |
| T13 | PRD-EXT-02 | OneDrive | OAuth scopes, Encrypted Workspace Storage ciphertext, General External File Access, expiry/revoke/conflict | Live integration | Blocker |
| T14 | PRD-EXT-03 | Dropbox | OAuth scopes, Encrypted Workspace Storage ciphertext, General External File Access, expiry/revoke/conflict | Live integration | Blocker |
| T15 | PRD-EXT-04 | Nextcloud | OAuth scopes, Encrypted Workspace Storage ciphertext, General External File Access, expiry/revoke/conflict | Live integration | Blocker |
| T16 | PRD-EXT-05 | Provider failure | Rate limit, network loss, partial upload, unsupported operation; local data preserved | Integration/Recovery | Blocker |
| T17 | PRD-AI-01 | AI separation | Built-in AI/BYOK/Development AI credentials, routing, logs, cost boundaries | Security/Integration | Critical |
| T18 | PRD-BYOK-01 | BYOK privacy | Owner/Admin/collaborator cannot read user key; no unapproved paid fallback | Security | Critical |
| T19 | PRD-REC-01 | Backup/restore | Client-encrypted backup, restore on authorized device, version/key association integrity | Recovery/Security | Blocker |
| T20 | PRD-UX-01 | UI/UX | Desktop/tablet/mobile flows, keyboard/screen reader, truthful save/sync/encryption states | E2E/Accessibility | High |
| T21 | PRD-REL-01 | Release | Mandatory gates, rollback rehearsal, migration recovery, sanitized telemetry | Release | Blocker |

Provider tests T12–T15 must be run independently against real provider accounts/environments. A mock, shared adapter unit test, or successful test on one provider does not satisfy another provider's live integration requirement. Test both storage modes separately for every provider where capability is supported; document a safe, evidenced capability subset where the provider API prevents a requested operation.

Do not mark any test Pass until actual result and evidence are recorded. Plaintext leakage, key exposure, unauthorized access, silent overwrite, or data loss is a release blocker.