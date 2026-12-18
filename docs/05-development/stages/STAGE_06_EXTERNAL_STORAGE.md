# Stage 06 — External Cloud Storage Integrations

**Status:** Draft — Pending Owner Approval. **Execution:** Prohibited until this stage and provider plan are approved.

## Objective and prerequisites
Implement Google Drive, OneDrive, Dropbox and Nextcloud, with both required modes. Requires Stage 00 provider feasibility, Stage 03 E2EE boundary, approved adapters/OAuth/token design and test environments. App registrations or paid accounts need separate approval.

## Read first
PRD External Cloud Storage; Technical Architecture provider adapters/E2EE/OAuth/storage/sync/metadata; UI/UX provider flows; provider capability ADRs; QA provider matrix/security plan.

## Mandatory coverage
Test each provider independently. Both modes are required subject to documented/verified API capability:
A. Encrypted Workspace Storage: client encrypts product-managed workspace content before upload; provider receives ciphertext and minimum metadata.
B. General External File Access: user accesses ordinary external files through explicit OAuth scopes/API; files may be plaintext at provider unless user explicitly chooses an encryption workflow.

## Tasks
1. Implement separate vendor-neutral adapters and capability discovery.
2. Implement least-privilege OAuth, secure token storage, expiry/refresh/revocation/disconnect.
3. Implement connect/browse/select/open/edit/save-back/upload/download and move only where supported.
4. Encrypt workspace uploads client-side; restore only on authorized devices.
5. Clearly disclose general-file plaintext/provider exposure and user choices.
6. Distinguish local cache/offline availability/provider acknowledgement/sync status.
7. Handle rate limits, partial upload, file limits, conflicts and unsupported operations without losing local work.
8. Document scopes, provider-visible metadata, quotas, app verification and limitations.
9. Run independent live tests for every provider and both modes; mocks or one provider's success are insufficient.

## Acceptance and evidence
Separate verified capability matrix and live evidence for all four providers; both modes independently tested; workspace ciphertext confirmed; general-file exposure disclosed; OAuth least privilege; provider failure preserves local changes; unsupported operations not advertised. Record API/version/date/scopes/environment/results without exposing secrets.

## Stop conditions and approvals
If a provider cannot safely support a mandatory mode, document exact limitation and seek Owner decision; do not silently drop requirements or claim support. No paid upgrade/app registration without approval. Owner approval of Stage 06 and OAuth scopes required; commit, merge, deployment and paid services separately approved.