# Development Stage Prompts

## Purpose and authority

Stage prompts decompose the Development Master Prompt into bounded work packages. Approved Product Vision, PRD, Technical Architecture, UI/UX Specification, Development Master Prompt, PROJECT_INDEX, and AI_ONBOARDING remain authoritative.

**Status: Draft — Pending Owner Approval.** Every stage prompt here is a proposal for review only. Presence in GitHub or a documentation commit does not grant implementation authority. No stage may begin until the Owner explicitly approves that specific stage and its scope.

## Execution rules

- Execute only one Owner-authorized stage at a time; never proceed automatically.
- Read only relevant documents and dependencies identified by PROJECT_INDEX; expand context for security, correctness, or cross-module risks.
- Preserve mandatory MVP: E2EE/full key lifecycle; cross-device Real-Time Sync; Basic Collaboration; four external storage providers and both modes; explicit AI data-access consent; Basic Admin Dashboard; QA/security/release gates.
- Free-first applies to Development AI and development infrastructure. No paid services, billing, account upgrades, or cost without separate approval.
- No unapproved change to product scope, architecture, security, provider commitments, data model, or business policy.
- Cryptography, identity, authorization, sync, recovery, and migration require independent review and risk-based tests.
- Never claim implementation, tests, provider compatibility, security, or release readiness without evidence.
- Update checkpoints/handoff with actual branch/commit, files, tests/results, risks, approvals, and next action.
- Stage approval does not approve commit, merge to main, deployment, paid services, or the next stage unless explicitly stated.

## Proposed sequence

| Stage | File | Outcome | Dependency |
|---|---|---|---|
| 00 | STAGE_00_FOUNDATION_AND_DECISIONS.md | Repository/environment validation, ADR drafts, cost/provider feasibility, implementation plan | Owner approval of Stage 00 |
| 01 | STAGE_01_PLATFORM_FOUNDATION.md | App shell, auth foundation, local-first persistence, module boundaries | Stage 00 decisions approved |
| 02 | STAGE_02_EDITORS.md | Notepad and Code Editor core workflows | Platform/local persistence |
| 03 | STAGE_03_E2EE.md | Reviewed E2EE design and full key lifecycle | Crypto ADR and independent security review |
| 04 | STAGE_04_REALTIME_SYNC.md | Encrypted cross-device sync, offline queue, conflict safety, backup/version integrity | E2EE primitives and local data model |
| 05 | STAGE_05_BASIC_COLLABORATION.md | E2EE sharing, Owner/Editor/Viewer, invitations, revocation, rotation | E2EE and sync contracts |
| 06 | STAGE_06_EXTERNAL_STORAGE.md | Four provider adapters, both storage modes, verified limits | E2EE, adapter contracts, provider feasibility |
| 07 | STAGE_07_AI_WORKSPACE.md | AI Assistant/Editor/Agent, Built-in AI/BYOK separation, consent | E2EE and AI data-access contracts |
| 08 | STAGE_08_ADMIN_QA_RELEASE.md | Basic Admin Dashboard, integrated QA/security, release/rollback evidence | Core MVP workstreams and test environments |

This is a proposed dependency-aware baseline, not permission to start or a guarantee of final order. Stage 00 may recommend resequencing; changes to approved scope or architecture require Owner approval.

## Required content in every stage prompt

Status; purpose; prerequisites; authoritative reading list; scope/exclusions; task sequence; deliverables/files; acceptance criteria; tests/evidence; security/privacy/data risks; cost constraints; required approvals; checkpoint updates; and stop conditions.

A stage is complete only when acceptance criteria have evidence, tests have actual results, checkpoints are updated, unresolved issues are disclosed, and Owner accepts the handoff.