# Stage 04 — Encrypted Real-Time Sync, Offline Queue, and Recovery

**Status:** Draft — Pending Owner Approval. **Execution:** Prohibited until this stage is explicitly approved.

## Objective and prerequisites
Deliver same-account cross-device sync while preserving local-first editing, E2EE, offline work and conflict integrity. Requires Stage 01 local persistence, Stage 03 E2EE interfaces and approved sync/version/concurrency/metadata contracts.

## Read first
PRD sync/offline/conflict/backup; Technical Architecture local-first/sync/data/E2EE/conflict/backup; UI/UX Sync & Conflict Center; QA matrix/security plan/acceptance; approved ADRs.

## Tasks
1. Sync encrypted content and authorized key envelopes across devices.
2. Use stable operation IDs, idempotent retry, acknowledgement-based status and version/concurrency checks.
3. Persist offline operations and queue across reload/restart.
4. Detect stale writes/conflicts and preserve competing versions.
5. Offer compare/keep-both/reviewed merge where supported; no silent last-write-wins.
6. Distinguish Saved Locally, Pending Sync, Syncing, Synced, Offline, Sync Error and Conflict using actual state.
7. Integrate encrypted backup/version integrity and restore.
8. Handle duplicate/out-of-order events, partial failures, quotas and account/session changes.
9. Keep plaintext and key material out of logs/diagnostics.

## Acceptance and evidence
Multi-device sync correct; offline work survives restart; retries are idempotent; conflicts preserve versions until explicit resolution; Synced requires remote acknowledgement; no silent overwrite/data loss/plaintext leakage. Test multi-device, offline/reconnect, replay, concurrency, network failure, backup/restore and storage inspection.

## Stop conditions and approvals
Stop on lost local operation, false acknowledgement, overwritten conflict, unauthorized key distribution or version mismatch. Owner approval of stage and sync ADR required; migrations, paid infrastructure, commit, merge and deployment need separate approval.