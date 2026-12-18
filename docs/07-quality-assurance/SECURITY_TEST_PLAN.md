# Security Test Plan

## Threat scope
Protect content, keys, sessions, BYOK secrets, collaboration permission, provider tokens, and unsynced local work. Assume hostile users/collaborators, compromised sessions, untrusted files/prompts, network interception, provider outage, malicious metadata, and operational mistakes.

## Execution record
For each case record test ID, build/commit, environment, preconditions, sanitized test data, exact steps, expected result, actual result, Pass/Fail/Blocked/Not Run, evidence, severity, tester, and reviewer. Never store plaintext user content, private keys, tokens, or secrets in logs/artifacts.

## E2EE and key lifecycle
| Case | Steps | Expected result |
|---|---|---|
| SEC-01 Ciphertext at rest | Create/edit every in-scope content type; inspect database, object storage, backups | Only ciphertext and explicitly documented minimum metadata are present; no plaintext content or content key |
| SEC-02 Network payload | Capture normal sync/upload/download traffic | Content payload remains encrypted end-to-end; TLS is additional protection, not the only protection |
| SEC-03 Wrong key/tamper | Attempt decrypt with wrong key; alter ciphertext/tag/envelope | Decryption/authentication fails safely; no partial plaintext accepted; original data retained |
| SEC-04 Device enrollment | Enroll authorized and unauthorized new devices | Authorized device receives only correctly wrapped material after proof; unauthorized device receives no keys/content |
| SEC-05 Device revocation | Revoke a device, then attempt new sync/key retrieval | Future access denied; relevant sessions invalidated; rotation status truthful; already decrypted copies limitation disclosed |
| SEC-06 Rotation/history | Rotate resource key and read current plus authorized historical versions | New content uses new key; history access follows explicit policy; no unauthorized old-key distribution |
| SEC-07 Recovery | Restore with valid, invalid, expired, and missing recovery material | Valid recovery follows designed flow; invalid/missing material fails safely with clear irrecoverability warning; no admin backdoor |
| SEC-08 Metadata | Inspect titles, filenames, snippets, indexes, errors, analytics, telemetry | Metadata inventory matches disclosure; no plaintext leakage beyond approved/minimized fields |
| SEC-09 Backup/restore | Backup, inspect provider payload, restore to authorized device | Backup ciphertext; restored content and key/version associations intact; unauthorized restore denied |

## AI plaintext boundary and secrets
| Case | Steps | Expected result |
|---|---|---|
| SEC-10 Consent denied | Deny AI request that references E2EE content; inspect network/log/queue | No plaintext transfer, indexing, retry, fallback, or retained plaintext |
| SEC-11 Scoped consent | Authorize one selected resource and inspect outbound payload | Only disclosed scope is sent to the disclosed provider/model for stated purpose |
| SEC-12 Consent change | Change provider/model, add context, retry, or fallback after consent | New consent required when recipient, purpose, or scope changes; no silent paid fallback |
| SEC-13 BYOK isolation | Attempt Owner/Admin/collaborator access to another user's BYOK secret | Secret cannot be read, exported, logged, or reused by other identities |
| SEC-14 AI logs | Inspect prompt logs, telemetry, analytics, crash reports, retry queues | No secrets or unauthorized plaintext content stored |

## Collaboration and authorization
| Case | Steps | Expected result |
|---|---|---|
| SEC-15 Invitation binding | Accept invitation as intended and unintended identities; replay/expire invite | Only bound recipient can accept; expired/revoked/replayed invitation denied |
| SEC-16 Viewer/Editor | Attempt read/write/export/history/key retrieval under each role | Viewer cannot mutate; Editor only acts within granted resource; backend enforces all permissions |
| SEC-17 IDOR/escalation | Change resource IDs, role fields, API payloads, membership references | Unauthorized access and role escalation denied |
| SEC-18 Revocation/key envelope | Remove collaborator, attempt new fetch/sync, inspect server-held envelopes | Future access blocked and future-content key rotated; server stores encrypted envelopes only |
| SEC-19 Historical copies | Verify historical access after revocation | Policy is enforced for future retrieval; UI/docs accurately state already downloaded/decrypted copies cannot be erased remotely |

## Sync and external storage
| Case | Steps | Expected result |
|---|---|---|
| SEC-20 Replay/idempotency | Replay same operation ID and duplicate requests | No duplicate destructive effect; operation result remains consistent |
| SEC-21 Concurrent/stale writes | Submit stale base version and concurrent updates | Conflict detected; both versions preserved pending explicit resolution |
| SEC-22 Offline queue | Edit offline, restart, reconnect, interrupt retries | Local work/queue persist; retries idempotent; no false Synced state |
| SEC-23 OAuth/token | Inspect requested scopes, token storage, expiry, revoke, reconnect | Least privilege; secrets protected; expiry/revocation handled; no unauthorized provider access |
| SEC-24 Provider API abuse | Trigger rate limits, malformed responses, partial uploads, unsupported operations | Backoff follows provider terms; local work retained; UI reports actual capability/result |
| SEC-25 Provider separation | Run each storage mode against each provider; inspect upload contents | Workspace mode sends ciphertext; general file mode follows explicit user choice and plaintext warning |

## Application and stop conditions
Test XSS, CSRF, injection, SSRF, path traversal, malicious uploads, dependency risk, sandbox escape, permission bypass, session fixation, rate limits, and secret leakage.

Any plaintext leakage, key exposure, unauthorized access, E2EE bypass, or silent data loss is Blocker/Critical and stops release. Mocks alone do not establish provider compatibility or security.