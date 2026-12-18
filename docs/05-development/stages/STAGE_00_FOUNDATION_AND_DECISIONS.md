# Stage 00 — Foundation, Repository Validation, and Decisions

**Status:** Draft — Pending Owner Approval. **Execution:** Prohibited until this stage is explicitly approved.

## Objective and prerequisites
Verify the repository, development environment, architectural dependencies, cost constraints, and unresolved decisions before implementation. Requires Owner approval of Stage 00 and access to the authorized branch. No paid service, billing, public OAuth registration, or deployment is allowed.

## Read first
PROJECT_INDEX, AI_ONBOARDING, Product Vision, PRD, Technical Architecture, UI/UX, Development Master Prompt, Development Efficiency Standard, relevant QA/checkpoint/release documents.

## Tasks
1. Inspect actual branch/HEAD/tree, working tree, source files, package manifests, tests, CI and checkpoints. Do not infer code state from docs.
2. Inventory runtime/tooling, local resource limits, dependencies, existing tests and build status.
3. Map MVP modules, dependencies, blockers and risks.
4. Evaluate infrastructure against portable/vendor-neutral architecture and Rp0 development target; record free-tier limits and caveats.
5. Draft ADRs for E2EE/key lifecycle, identity/device enrollment/recovery, sync/conflicts, provider adapters, metadata and AI plaintext boundary.
6. Compare maintained audited crypto libraries/platform support; do not invent algorithms or approve protocols. Obtain independent security review.
7. Research documented API capabilities/prerequisites for Google Drive, OneDrive, Dropbox and Nextcloud. Do not claim live tests or register apps.
8. Propose an evidence-based implementation sequence and identify decisions requiring Owner input.

## Deliverables and acceptance
Repository/environment report with exact commit; dependency/risk register; ADR drafts with alternatives and unresolved questions; cost/provider feasibility notes; updated checkpoints and handoff. Every factual claim must have evidence. Unknowns remain explicitly unknown. No paid resource, app registration, merge or deployment.

## Tests and stop conditions
Read-only repository inspection and existing test inventory. Record exact commands/results if run; otherwise Not Run. Stop for inconsistent repository state, unresolved high-impact decisions, cost, or security design gaps.

## Approvals
Owner approval to start; separate approval for architecture decisions, paid infrastructure, OAuth registration, commits, merge and deployment. Stage 00 handoff must be accepted before Stage 01.