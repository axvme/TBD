# Test Matrix

Status: Not Run / Pass / Fail / Blocked / N/A. Record build, environment, and evidence for each test.

| ID | Area | Minimum scenarios | Level | Critical |
|---|---|---|---|---|
| T01 | Notepad | Rich Text, Markdown, Plain Text edit/save/reopen/export | E2E | Yes |
| T02 | Code Editor | Open/edit/save, unsaved state, project boundaries | E2E | Yes |
| T03 | Auth | Signup/login/logout/session expiry/ownership | Security/E2E | Yes |
| T04 | E2EE | Server/provider ciphertext, wrong key, no plaintext logs | Security | Blocker |
| T05 | Keys | Device enrollment/revoke, recovery, rotation | Security/E2E | Blocker |
| T06 | Offline | Offline edit, reload/crash recovery, queue persistence | Recovery | Yes |
| T07 | Sync | Multi-device, idempotent retry, ack, duplicate delivery | Integration | Yes |
| T08 | Conflict | Concurrent changes, preserve versions, explicit resolution | E2E | Blocker |
| T09 | Collaboration | Invite, Viewer read-only, Editor write, revoke, IDOR | Security | Blocker |
| T10 | Collab keys | Key envelope, rotation after revoke, history access | Security | Blocker |
| T11 | Google Drive | OAuth, encrypted workspace upload, ordinary file access | Live integration | Yes |
| T12 | OneDrive | OAuth, encrypted workspace upload, ordinary file access | Live integration | Yes |
| T13 | Dropbox | OAuth, encrypted workspace upload, ordinary file access | Live integration | Yes |
| T14 | Nextcloud | OAuth, encrypted workspace upload, ordinary file access | Live integration | Yes |
| T15 | External sync | Expiry, rate limit, conflicts, failed save-back, no loss | Integration | Yes |
| T16 | AI consent | Scope/provider/purpose, deny prevents transfer | Security | Blocker |
| T17 | BYOK | Secret isolation, no sharing/admin read, no paid fallback | Security | Blocker |
| T18 | Admin | Role boundaries, audit, no content/key access | Security | Yes |
| T19 | Responsive | Desktop/tablet/mobile, keyboard, accessibility | E2E | Yes |
| T20 | Backup | Encrypted backup, recovery, restore integrity | Recovery | Blocker |
| T21 | Export | Complete user export and disclosure | E2E | Yes |
| T22 | Release | Build, migration, deploy smoke, rollback rehearsal | Release | Yes |

Provider integrations must be tested independently against real provider behavior.