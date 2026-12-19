# Acceptance Criteria

## Status and evidence
Every criterion uses Pass / Fail / Blocked / Not Verified. Pass requires a verifiable implementation commit, build, environment, test method, actual result, evidence reference, and reviewer. Documentation or a planned test is not implementation evidence.

## Traceability

| Requirement ID | PRD scope | Mandatory acceptance |
|---|---|---|
| PRD-SEC-01 | Authentication, authorization, isolation | Ownership/session/permission enforced server-side; unauthorized access denied |
| PRD-E2EE-01 | E2EE content coverage | All Notepad modes, code, workspace files/attachments, saved AI data, collaboration content encrypted client-side before cloud storage/sync |
| PRD-E2EE-02 | Key lifecycle | Identity/device keys, enrollment, wrapping, recovery, rotation, revocation, history, search, backup/restore, multi-device tested |
| PRD-E2EE-03 | Metadata boundary | Metadata inventory/minimization documented; no plaintext content or key leakage in server/provider/log/telemetry |
| PRD-E2EE-04 | AI boundary | Scoped disclosure and explicit consent before plaintext transfer; denied consent prevents transfer |
| PRD-SYNC-01 | Local-first/offline | Offline edit, local persistence, restart/crash recovery, pending queue |
| PRD-SYNC-02 | Cross-device sync | Same-account multi-device sync with real acknowledgement and E2EE payload |
| PRD-SYNC-03 | Conflict safety | Stable operation identity, idempotent retry, version control, explicit conflict resolution, no silent overwrite/data loss |
| PRD-COLLAB-01 | Basic collaboration | Invite/share, Owner/Editor/Viewer, membership management, permission enforcement, sync and revocation |
| PRD-COLLAB-02 | Collaboration E2EE | Per-resource content key and per-collaborator encrypted envelopes; rotation for future content; copy limitation disclosed |
| PRD-EXT-01 | External providers | Google Drive, OneDrive, Dropbox, Nextcloud each pass independent live integration tests |
| PRD-EXT-02 | Storage modes | Both Encrypted Workspace Storage and General External File Access tested independently for each provider |
| PRD-AI-01 | AI separation | Built-in AI, BYOK, Development AI remain separate in credentials, routing, usage, and permissions |
| PRD-BYOK-01 | BYOK privacy | Owner/Admin/collaborators cannot read user API keys; no paid fallback without explicit consent |
| PRD-REC-01 | Backup/recovery | Client-encrypted backup and authorized restore preserve content/version/key integrity |
| PRD-UX-01 | UX/accessibility | Security, consent, sync/conflict, collaboration, and provider flows work responsively and accessibly |
| PRD-REL-01 | Release | Mandatory security, data integrity, provider, backup/restore, rollback, and approval gates pass |

## E2EE
- All in-scope content is client-encrypted before cloud storage/sync.
- Server does not hold plaintext content keys or receive plaintext content on normal storage/sync paths.
- Device enrollment, key wrapping, recovery, rotation, revocation, history, backup/restore, and multi-device are tested.
- Offline waiver is an explicit, user-approved operational exception (affected devices and retention consequences shown), not proof that a device is unreachable; a waiver only yields a `retention-constrained` commit and never authorizes retirement. Required scenario: an online device that is wrongly waived rejects the waiver for itself, publishes signed waiver-challenge evidence and newer inventory, and blocks reconciled retirement until reconciliation completes — with no automatic data/key deletion and separate explicit `user-forced` confirmation.
- Rotation can be aborted by root or another active `key.rotate` device (signed statement referencing the exact DRAFT hash, user-confirmed, independent of untrusted clock/`expiresAt`); DRAFT/ABORT/COMMIT races resolve deterministically on the canonical chain and `rotationNonce`/`newPub` are never reused after abort.
- Normal sync/reconnect exchanges signed chain heads and evidence; unexplained head differences raise a split-view warning, retain conflicting evidence, block sensitive operations, and converge via canonical-chain selection/replay after evidence exchange. This does not prevent server withholding or all split-view forms; key transparency remains a separate enhancement.
- Protocol resource limits (signed statement, header/payload, `supersedes`/`reissues`, active devices, inventory entries/snapshot, page/chunk, structure depth, evidence bundle) are enforced before allocation/parsing, fail closed, never silently truncate, reject partial snapshots, preserve local data, and verify paginated integrity.
- Inventory and manifest capacity limits are consistent: per-device snapshot limits are separate from global account limits; the deduplicated union across all active devices cannot exceed the global account/manifest limit; entries are deduplicated deterministically per `(keyId, keyVersion)`/`entryHash` with content conflicts failing closed; all pages bind to the same snapshot/version/hash and a partial manifest/snapshot is never complete; reaching a capacity limit rejects safely, keeps local data, and shows actionable guidance.
- Signed chain heads are fresh only when a device answers a current single-use challenge: challenge nonces are random and bound to account/requester/target/protocol; the response binds head fields and the challenge; old, swapped, duplicate, or replayed responses are rejected; an unanswered or server-withheld challenge is `unavailable`/`incomplete-evidence`, not a current head; old head evidence is retained for audit; this does not prevent server withholding or all split-view forms.
- Backup restore, recovery, or import invalidates every pending head challenge and increments a local challenge generation; responses are valid only for the active generation, consumed challenge IDs/nonces are stored monotonically and never re-activated, challenge status and response consumption are atomic, and clocks are never the anti-replay evidence. Full local-state rollback outside the restore procedure is documented as residual risk.
- Head-challenge abuse is bounded: at most one pending challenge per target and a bounded total, retry uses the same challenge bytes until expiry, responses per target are rate-limited with backoff, state is garbage-collected only after the audit retention period, and limits never block legitimate reconciliation after reconnect.
- Tombstone compaction is explicit and user-confirmed only after every active device has published a checkpoint containing the tombstone, reconciled the deletion locally, and acknowledged the compaction plan; offline devices block compaction of their entries; a compacted-tombstone root rejects resurrection of compacted entries from stale inventories or backups; incomplete proof keeps tombstones, capacity-full without proof rejects safely and never truncates or deletes automatically.
- Rotation abort remains available to root or active `key.rotate` devices without deadlock, but non-root aborts are chain-counted per `oldEpoch` and capped (`MAX_ROTATION_ABORTS_PER_EPOCH`); further non-root aborts are rejected, root-signed abort and root-signed `supersedes` over a stalled DRAFT remain recovery paths, every abort requires user confirmation showing consequences, repeated aborts are shown in UI/audit, and abort never deletes data or keys.
- Search/indexing does not upload plaintext without explicit consent and a reviewed threat model.
- AI plaintext transfer requires scoped disclosure and explicit user authorization.
- Ciphertext inspection covers database, object storage, logs, telemetry, backups, and provider payloads.

## Sync
- Offline edits persist across reload/restart and enter a durable queue.
- Same-account devices sync with acknowledgement-driven states.
- Retry is idempotent; conflicts preserve versions and require explicit resolution.
- Saved Locally, Pending Sync, Syncing, Synced, and Sync Error are not conflated.
- No silent overwrite or data loss.

## Basic Collaboration
- Invite/share, Owner/Editor/Viewer, member management, sync, and revocation work.
- Viewer is read-only; Editor is scoped.
- Per-resource content keys are wrapped for each authorized collaborator; server stores encrypted envelopes only.
- Revocation rotates keys for future content and accurately explains previously downloaded/decrypted copies cannot be erased remotely.
- Advanced simultaneous editing, cursors, selections, and presence are not MVP acceptance.

## External Cloud Storage
- All four named providers pass independent live tests.
- Both storage modes are tested separately for every provider; mocks do not count as live integration.
- Workspace content is encrypted client-side before provider upload.
- General file access explains that ordinary files may be plaintext at provider unless user explicitly selects an encryption workflow.
- OAuth scopes, metadata exposure, API limits, supported operations, conflict behavior, token expiry/revocation, and provider acknowledgement are verified and documented.

## Other mandatory requirements
- Notepad and Code Editor work without AI.
- Built-in AI/BYOK/Development AI remain separate.
- BYOK keys are private from Owner/Admin and collaborators.
- No unapproved paid fallback, subscription, ads, credits, paywall, or automatic billing.
- Release gates pass with evidence; implementation, testing, and verification are reported as separate states.
