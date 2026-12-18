# Stage 03 — End-to-End Encryption and Key Lifecycle

**Status:** Draft — Pending Owner Approval. **Execution:** Prohibited until this stage and its cryptographic ADR are explicitly approved.

## Objective and prerequisites
Implement and independently verify client-side E2EE for every mandatory MVP content type. Requires Stage 00 accepted, approved crypto protocol/library ADR, threat model, metadata inventory, identity/device and recovery designs, independent security review.

## Read first
PRD E2EE/security/AI/collaboration/storage; Technical Architecture E2EE/identity/storage/sync/collaboration/backup/AI; UI/UX Security & Encryption Center/consent; Security Test Plan; Acceptance Criteria; approved ADRs.

## Coverage
Notepad modes, code contents, workspace documents/files/attachments, saved AI conversations/prompts/context/outputs, collaboration content/comments/discussions, backup and versioned content.

## Tasks
1. Finalize threat model, trust boundaries, audited library assessment and independent review.
2. Specify identity/device keys, enrollment, authentication binding, key wrapping/envelopes, per-resource keys, versioning, rotation, revocation, recovery/lost device and history.
3. Specify serialization, authenticated encryption interfaces, nonce/IV handling, derivation/wrapping and algorithm agility only as approved by ADR.
4. Implement client encryption/decryption; prevent server plaintext on normal storage/sync paths.
5. Store ciphertext and encrypted key envelopes separately from minimum metadata.
6. Implement device/recovery UX without Owner/Admin backdoor or plaintext key exposure.
7. Keep search/index local; no plaintext index upload without explicit approved design/consent.
8. Encrypt backups/version content and verify restore/key association.
9. Redact logs, telemetry, crash reports, analytics and queues.
10. Integrate AI consent boundary contracts; actual AI transmission belongs to Stage 07.

## Acceptance and evidence
All in-scope content encrypted before cloud persistence/sync; no unauthorized plaintext/key in server, storage, logs or backups; enrollment, multi-device, recovery, revocation, rotation and history verified; tamper/wrong-key cases fail safely; independent review has no unresolved blocker. Run full E2EE security tests, storage/network inspection, recovery and multi-device tests.

## Stop conditions and approvals
Any key exposure, plaintext leakage, unauthenticated ciphertext, recovery bypass, data loss or unresolved critical review finding blocks progress. Do not improvise cryptography. Requires Owner approval of ADR and stage plus independent security review. Destructive migrations, paid services, commit, merge and deployment require separate approval.