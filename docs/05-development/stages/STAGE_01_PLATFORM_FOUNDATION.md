# Stage 01 — Application and Local-First Platform Foundation

**Status:** Draft — Pending Owner Approval. **Execution:** Prohibited until this stage is explicitly approved.

## Objective and prerequisites
Build the minimal responsive web application foundation and modular boundaries. Requires Stage 00 acceptance, approved architecture/stack decisions, authorized branch and write scope.

## Read first
PROJECT_INDEX, AI_ONBOARDING, PRD platform/auth/local-first sections, Technical Architecture architecture/stack/security, UI/UX shell/responsive/accessibility, Development Master Prompt, Efficiency Standard, QA and checkpoints.

## Tasks
1. Establish modular-monolith structure and adapter boundaries.
2. Configure strict TypeScript, build/lint/test scripts, environment validation and safe secret handling.
3. Implement responsive shell, navigation, theme foundation and accessible primitives.
4. Implement only the approved authentication/account lifecycle after provider/security design approval.
5. Establish local-first persistence, schema versioning/migrations and safe local data handling.
6. Define typed contracts for documents, projects, preferences, sync status, provider adapters and errors.
7. Implement guest/local mode and account transition according to PRD.
8. Add redacted observability; never log plaintext, tokens, API secrets or private keys.
9. Establish CI/local developer commands where supported.

## Exclusions
No E2EE cryptography before Stage 03 and approved ADR; no claims of sync, collaboration or provider integration; no paid service, billing, deployment or main merge.

## Deliverables and acceptance
App shell, module boundaries, typed contracts, local persistence, approved auth foundation, build/test/lint setup, env example without secrets, docs/checkpoints. App builds reproducibly; local data survives reload/restart; migrations and auth are tested; UI is responsive/accessibile; logs redact secrets.

## Tests and stop conditions
Unit/integration/migration/persistence/auth/responsive/accessibility/redaction tests. Stop for unresolved auth/data ownership, risky migration, required paid service or weakened local-first guarantees.

## Approvals
Owner approval of Stage 01. Separate approvals for paid service, architecture changes, commit, merge and deployment.