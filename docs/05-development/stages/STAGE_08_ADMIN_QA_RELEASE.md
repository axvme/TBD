# Stage 08 — Basic Admin Dashboard, Integrated QA, and Release Readiness

**Status:** Draft — Pending Owner Approval. **Execution:** Prohibited until this stage and release scope are approved.

## Objective and prerequisites
Complete Basic Admin Dashboard and evidence-based system quality/security/operational readiness. Requires core MVP workstreams reviewable, Stage 03–07 evidence, approved deployment target and operational ownership. Production secrets, paid infrastructure and deployment permissions need separate approval.

## Read first
PRD Admin/security/operations; Technical Architecture Admin Control Plane/auth/logging/infrastructure; UI/UX Admin; QA Strategy/Test Matrix/Security Test Plan/Acceptance Criteria; Release Strategy/Checklist/Deployment/Rollback/Release Gates; checkpoints.

## Tasks
1. Implement Basic Admin Dashboard as separate Admin Control Plane, not access to private User Workspace.
2. Implement approved Owner auth, global service controls, basic provider/feature management, infrastructure status, user/account management, security audit events and maintenance.
3. Ensure Admin cannot read BYOK keys or private E2EE plaintext.
4. Run integrated E2E QA for Notepad, Code Editor, AI, E2EE, local-first, sync, collaboration and all four providers/two modes.
5. Execute security tests for crypto/key lifecycle, authorization, metadata, AI consent, OAuth, offline queue, conflicts, backup/restore and data loss.
6. Test performance, accessibility, browser/device compatibility, resilience and log redaction.
7. Rehearse backup/restore and rollback with non-production data.
8. Prepare incident response, monitoring, release notes, known limitations and privacy/security disclosures.
9. Verify every release gate with evidence; unrun tests remain Not Run/Blocked.
10. Deliver a release recommendation to Owner; do not deploy.

## Acceptance and evidence
Admin boundary is enforced; BYOK/private plaintext inaccessible to Admin; mandatory MVP criteria have actual test evidence; no blocker/critical security/data/cost issue remains; four providers have independent live evidence; backup/rollback rehearsed; deployment docs match approved infrastructure; limitations disclosed.

## Stop conditions and approvals
Any critical finding, missing provider evidence, plaintext/key leakage, data loss, failed rollback, unapproved billing or unknown production config blocks release. Owner approval of stage and explicit deployment approval required. Paid infra, domain/DNS, migrations, merge and public launch separately approved.