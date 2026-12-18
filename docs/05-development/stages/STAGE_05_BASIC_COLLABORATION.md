# Stage 05 — Basic E2EE Collaboration

**Status:** Draft — Pending Owner Approval. **Execution:** Prohibited until this stage and its permission/key protocol are approved.

## Objective and prerequisites
Deliver mandatory Basic Collaboration without delaying it for advanced simultaneous editing. Requires Stage 03 E2EE/key envelopes, Stage 04 sync contracts and approved invite/permission/revocation design.

## Read first
PRD Basic Collaboration; Technical Architecture collaboration/permission/E2EE; UI/UX Collaboration Management; Security Test Plan; Test Matrix; Acceptance Criteria; relevant ADRs.

## Tasks
1. Implement private/restricted sharing and invitations bound to recipient identity.
2. Implement Owner, Editor and Viewer roles only.
3. Enforce backend/client permissions for read, write, export, history, sync, invitation and key-envelope retrieval.
4. Implement pending/accepted/expired/revoked invitations and member list.
5. Implement role change, remove, leave and revoke.
6. Use per-resource content keys and encrypted key envelopes for authorized collaborators.
7. On revocation, block future access according to protocol and rotate keys for future content.
8. Explain previously downloaded/decrypted copies cannot be remotely erased.
9. Ensure Viewer read-only and Editor scoped to authorized resources.
10. Preserve E2EE and conflict-safe collaboration sync.

## Exclusions
Advanced simultaneous editing, cursors, selections, presence and advanced collaborative editing are roadmap. No public links or extra roles without approval.

## Acceptance and evidence
Invite lifecycle/recipient binding works; roles enforced server-side; IDOR/escalation denied; server stores ciphertext/encrypted envelopes only; revocation and future key rotation verified; limitation disclosed; shared changes sync safely. Test invitation replay/expiry, role matrix, IDOR, key access, rotation and collaborator sync.

## Stop conditions and approvals
Stop for unauthorized content/key access, Viewer write, Editor scope escape, false revocation claim or failed rotation. Requires Owner approval of stage and permission/revocation ADR plus independent security review. Public links, new roles, commit, merge and deployment require separate approval.