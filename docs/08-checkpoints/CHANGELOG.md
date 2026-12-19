# Changelog

Record meaningful project and workflow changes. Do not mark an unmerged branch as released.

## 2026-12-19 — Stage 03A Revision 3: authenticated inventory completeness and supersession semantics
- Revised `docs/14-security-architecture/` (all five docs) after audit findings F-17..F-18. Documentation only; no encryption implementation, crypto dependency, schema/auth/IndexedDB change, or application source change.
- Authenticated rotation inventory completeness (F-17): per-device signed `TBD-INV-v1` inventory commitment (`inventorySeq`/`prevInventoryHash` chain, `inventoryRoot`, entry snapshot `{keyId, keyVersion, resourceId, objectKind, state}`, bound to `directorySeq`/`directoryHeadHash`); rotation DRAFT references active-device commitments; `targetManifestHash`/`newManifestHash` must cover the union of active entries from those commitments (not a server list); `inventorySetHash` bound in `wrap-rotation-commit`; ACK binds the device commitment plus `inventoryVerified`/`manifestCoversInventory`; offline waiver only waives ACK/smoke test and never inventory coverage; device without commitment → pending/fail-closed; late objects recovered via `wrap-rotation-repair` + new commitment; old keys/envelopes/ciphertext not retired before the retirement gate.
- Deterministic semantic supersession over the immutable chain (F-18): statement chain (`directorySeq`/`prevHash`/`statementHash`/envelope bytes) is never rewritten or deleted; canonical chain selection from genesis-verified candidates (same-sequence root-signed beats delegated; two delegated differ → only root-signed at that sequence with `supersedes`; two root-signed differ → root equivocation fail-closed); supersession closure over effective root-signed statements; transitive dependent invalidation (delegated certs, dependent rotations/commits/repairs, revocation no-ops); genesis replay to rebuild semantic state atomically without breaking sequence continuity or accepting invalid descendants; `account-genesis`/`root-rotation` not supersedable; fail-closed when unresolved.
- Threat model now has 50 threats (T-49..T-50 added) with updated T-35/T-43/T-47/T-48 mitigations and acceptance/test remapping. Updated `STAGE_03_E2EE.md`, `METADATA_INVENTORY.md`, `INDEPENDENT_SECURITY_REVIEW_PLAN.md`, `PROJECT_INDEX`, stages README, `README`, and checkpoints. Status: **Design Ready for Independent Review**; E2EE not available; independent review Not Performed; ADR finalization follows design review and precedes Stage 03B.

## 2026-12-19 — Stage 03A Revision 2: key directory and rotation protocol hardening
- Revised `docs/14-security-architecture/` (all five docs) after audit findings F-13..F-16. Documentation only; no encryption implementation, crypto dependency, schema/auth/IndexedDB change, or application source change.
- Signed statement integrity (F-13): `prevHash` is inside the canonical signed statement payload, bound with `accountId`, `statementType`, `directorySeq`, `issuerKeyId`, `issuerKind`, `issuedAt`, `supersedes`, `body`, and protocol/version context; deterministic genesis anchor; `statementHash` over the type-8 envelope; client verifies sequence + `prevHash` against local `{lastSeq, lastHeadHash}` with fail-closed gap/duplicate/conflict/rollback/fork behavior.
- Initial wrapping key publication (F-14): root-signed `account-genesis` carries `initialWrapEpoch = 1`, `initialWrapKeyId = K-ACC-WRAP-PUB:1`, `initialWrapPub`; new devices/collaborators verify the signed chain and `crypto_scalarmult_base(grant key) == initialWrapPub`; rotations chain from epoch 1.
- Authenticated rotation state machine (F-15): `IDLE → DRAFT → COMMITTED`/`ABORTED`; signed `wrap-rotation` DRAFT (rotationId, manifests, grants), `wrap-rotation-commit` (manifestHash, ackSetHash, ackCount, offlineWaivers), `wrap-rotation-abort`; signed ack objects binding rotationId/newEpoch/manifestHash/directorySeq/grant verification/smoke test; commit rejected if manifest/grant/ack incomplete or issuer revoked; expiry, retry, partial-failure, crash rules; old epoch retained until commit.
- Deterministic conflict resolution (F-16): eight-case matrix separating signature validity, issuer authorization, ordering, revocation effective time, trust anchor, and split-view; root-signed beats delegated; root-signed `supersedes`; unresolvable conflicts/root equivocation fail-closed; new-device bootstrap requires out-of-band fingerprint verification.
- Threat model now has 48 threats (T-45..T-48 added) with updated T-05/T-42/T-44 mitigations and acceptance/test remapping. Updated `STAGE_03_E2EE.md`, `METADATA_INVENTORY.md`, `INDEPENDENT_SECURITY_REVIEW_PLAN.md`, `PROJECT_INDEX`, stages README, `README`, and checkpoints. Status: **Design Ready for Independent Review**; E2EE not available; independent review Not Performed; ADR finalization follows design review and precedes Stage 03B.

## 2026-12-19 — Stage 03A Revision 1: cryptographic design correction
- Revised `docs/14-security-architecture/` (all five docs) after architecture audit findings F-01..F-12. Documentation only; no encryption implementation, crypto dependency, schema/auth/IndexedDB change, or application source change.
- Identity/delegation: `K-ACC-ROOT` is no longer distributed to devices (recovery material only); per-device `K-DEV-SIGN` + `K-DEV-ENC`; device + delegation certificates with capabilities (`device.enroll`, `device.revoke`, `key.rotate`) and bounded `delegationDepth`; root rotation and compromise procedures; server cannot forge certificates/statements.
- Wrapping/revocation: `K-ACC-WRAP-<epoch>` versioned with draft→commit rotation (signed `wrap-rotation`, full re-wrap to new epoch + `K-REC-PUB`, device grants, signed ack, completeness check before retirement); explicit lost vs compromised device procedures; five distinct revocation/rotation operations; no silent data loss; honest limits on already-downloaded/decrypted content.
- Crypto construction: banned `crypto_box_*`/sealed box for AAD objects; specified X25519 (`crypto_scalarmult`) → HKDF-SHA-256 (`crypto_kdf_hkdf_sha256_extract/expand`) → XChaCha20-Poly1305 + AAD (`headerBytes`) with separate Ed25519 signature; byte-level envelope v1 layout; per-path KDF table; Argon2id defaults/minimums; failure behavior.
- Key directory/initial trust: signed statement chain (`account-genesis`, `device-cert`, `revocation`, `wrap-rotation`, `root-rotation`, `recovery-rotation`), pinned root fingerprint, TOFU + out-of-band verification, SAS, sequence/hash chain rollback rejection, change alerts; split-view limitation disclosed; key transparency planned only.
- Threat model now has 44 threats (T-41..T-44 added), updated mitigation rows, and acceptance/test remapping. Updated `STAGE_03_E2EE.md`, `PROJECT_INDEX`, stages README, README, and checkpoints. Status: **Design Ready for Independent Review**; E2EE not available; independent review Not Performed; ADR finalization follows design review and precedes Stage 03B.

## 2026-12-19 — Stage 03A cryptographic design and security readiness
- Added canonical design docs in `docs/14-security-architecture/`: `THREAT_MODEL.md`, `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md`, `KEY_LIFECYCLE_DESIGN.md`, `METADATA_INVENTORY.md`, `INDEPENDENT_SECURITY_REVIEW_PLAN.md`. Documentation/analysis only; no encryption implementation, crypto dependency, schema/auth/IndexedDB change, or application source change.
- Split `docs/05-development/stages/STAGE_03_E2EE.md` into Stage 03A (design & security readiness) and Stage 03B (implementation after independent design review); all MVP requirements and acceptance gates preserved.
- Updated `PROJECT_INDEX`, stages README, `PROJECT_STATE`, `ARCHITECTURE`, `HANDOFF`, `NEXT_TASK`, `IMPLEMENTATION_STATUS`, `TASK_LOG`. Status: **Design Ready for Independent Review**; E2EE not available; independent review Not Performed.

## 2026-12-19 — Stage 02 audit correction: print/PDF flow and report reconciliation
- Fixed `printExportArtifact()`: open the popup without the `noopener` feature flag (browsers return `null` for it even on success), set `popup.opener = null` immediately before writing content, trigger focus and delayed `print()`, and return `false` only for a genuinely blocked popup. Sanitized export content is unchanged and script-free.
- Added unit test for successful popup opening, opener-isolation order before writing, sanitized HTML/link attributes, and print invocation; retained blocked-popup and sanitized export tests.
- Reconciled Stage 02 reports and checkpoints with verified GitHub facts: source commit `490a3d696fc3b45b14af72ea402a4af162bd71d3`, GitHub Actions CI run `50452958441` conclusion `success`; root report commits `a769d2b`/`fb10c5e` passed CI runs `50455396760`/`50455555245`. `main` remains unchanged.
- Verification of correction (local): `pnpm lint` Pass; `pnpm typecheck` Pass; `pnpm test` Pass (81 Vitest tests, editor unit 24); `pnpm build` Pass; Playwright E2E 8/8 Pass. Corrective commit `43b39287395a372f62dcb15d75f09bba8e64f4ad`; GitHub Actions CI run `50457224130` conclusion `success`. No E2EE, cloud sync, collaboration, provider file operations, AI, LSP, terminal/debugger/execution, direct PDF generation, or production-readiness claim.

## 2026-12-19 — Stage 02 professional Notepad and Code Editor core
- Added local Professional Notepad modes: Rich Text (Tiptap/ProseMirror toolbar, tables, task lists, links, sanitized HTML), Markdown (CodeMirror 6 editor + sanitized GFM preview with editor/preview/split modes), and Plain Text.
- Added Code Editor core with CodeMirror 6, approved language registry (28 options including JSX/TSX), on-demand syntax highlighting, large-document parser skip, tabs with keyboard navigation, find/replace (case/regex), undo/redo, go-to-line, language selection, word wrap/line numbers/tab/font settings, and truthful LSP-inactive status.
- Added document lifecycle: create/open/rename/favorite/recent/duplicate/move project/import/export, soft delete to local trash with restore and confirmed permanent delete; wired File/Favorites/Recent pages and `?doc=` links.
- Added byte-validating import (rejects empty/binary/invalid UTF-8/oversized without touching original), exact preservation of unknown text files including UTF-8 BOM, CRLF/CR, and Unicode before and after editing, and exports for Markdown/HTML/TXT/original code plus browser print-dialog PDF.
- Added debounced autosave, saved/dirty/saving/error states, conflict handling + save-as-copy, synchronous localStorage recovery snapshots with explicit restore/discard banner, unsaved close protection, focus mode, responsive mobile library/explorer dialogs, and mobile keyboard accessory bar.
- Extended contracts/local-db (code format, language/favorite/lastOpenedAt/deletedAt/originalFilename/unsupportedFormat, editor preferences, lifecycle repository methods) while keeping Dexie schema v2 via read normalization.
- Initial local verification (before commit): `pnpm lint` Pass; `pnpm typecheck` Pass; `pnpm test` Pass (80 Vitest tests); `pnpm build` Pass; Playwright E2E 8/8 Pass; 4 screenshots inspected. GitHub evidence: source commit `490a3d696fc3b45b14af72ea402a4af162bd71d3`, GitHub Actions CI run `50452958441` conclusion `success`; root report commits `a769d2b`/`fb10c5e` passed CI runs `50455396760`/`50455555245`. Audit correction above. No E2EE, sync, collaboration, provider file operations, AI, LSP, terminal/debugger/execution, direct PDF, or production-readiness claims. Report: `docs/13-stage-02/STAGE_02_IMPLEMENTATION_REPORT.md` and root `STAGE_02_IMPLEMENTATION_REPORT.md`.

## 2026-12-19 — Stage 01 review and CI verification
- Reviewed Stage 01 implementation report, source/architecture boundaries, repository commit, and GitHub Actions evidence.
- Accepted Stage 01 for its defined foundation scope; this is not production-readiness or independent security certification.
- Verified GitHub Actions run `50413182248` on commit `e588a4848b2265f2259de680fe7adf3dac3bba94`: dependency install, lint, typecheck, tests, and build all succeeded.
- Corrected stale CI status and removed routine technical decisions from Owner-action lists; separate Owner authorization remains for OAuth registration, paid funding/hosting/billing, merge, deployment, and privileged GitHub settings changes.
- Stage 02 remains a separate next stage and has not started.

## 2026-12-19 — Role and execution workflow alignment
- Clarified Owner / assistant / Freebuff coding-agent responsibilities.
- Removed redundant approval gates for routine documents and in-scope technical decisions.
- Reframed Stage 00 as a prepared prompt for Owner-operated Freebuff execution.
- Preserved separate authorization boundaries for paid services, billing, OAuth/app registration, destructive actions, merge to main, and deployment.
- Verification: documentation review only; no application source build/tests run.
- Branch: docs/cross-document-audit-2026-12.


## 2026-12-19 — Final cross-document audit
- Audited Product Vision, PRD, Technical Architecture, UI/UX, Development Master Prompt, Stage 00–08, Project Index, AI Onboarding, QA/security/acceptance, checkpoints, and release documentation.
- Removed conflicting per-stage approval language from Stage 01–08; each supplied stage prompt authorizes only its own scope, subject to dependency gates.
- Aligned Development Master Prompt governance with delegated routine documentation and in-scope technical maintenance.
- Updated Project Index statuses to distinguish current maintained baselines from explicit Owner approval.
- Recorded repository governance finding: `main` and working branch protection are disabled; no CI build/test workflow was found in the inspected tree.
- Added `docs/10-audit/FINAL_CROSS_DOCUMENT_AUDIT.md` with findings, remediation, residual risks, and verification boundaries.
- Verification: documentation cross-check and GitHub repository metadata inspection. Application implementation/build/tests and Freebuff capabilities remain Not Verified.

## 2026-12-19 — Stage 00 review and Stage 01 preparation
- Reviewed the GitHub Stage 00 review bundle.
- Clarified Stage 01 prompt: local-first/auth foundation can proceed without OAuth registration, production email delivery, or hosting; Google Sign-In remains deferred until configured by Owner.
- Updated Project State, Next Task, and Project Index to reflect Stage 00 review, bundle archival status, and Stage 01 readiness.
- Stage 00 remains planning/validation only; no application source code was created. Provider live tests and independent security review remain not performed.
- No OAuth registration, paid services, deployment, PR/merge, or changes to `main`.

## 2026-12-19 — Stage 01 local-first foundation
- Added pnpm Workspaces + Turborepo monorepo: `apps/web` (React + Vite + Tailwind + Radix + TanStack Router/Query + Zustand + Dexie), `apps/api` (Fastify + Zod + Drizzle schema), `packages/contracts`, `packages/local-db`, `packages/observability`.
- Implemented responsive app shell, accessible navigation dialog/skip link, theme tokens/persistence, guest local drafts/projects, typed contracts, Dexie schema v2 with v1→v2 migration, optimistic local conflict rejection, and guest→account migration with conflict detection/explicit confirmation/rollback.
- Added vendor-neutral `AuthService` contract and HTTP client; local Fastify auth/session lifecycle (register/verify/login/logout/me/sessions/revoke/reset, scrypt password hashing, hashed opaque tokens, HttpOnly/SameSite cookie, lockout, Origin check, security headers). Auth uses an in-memory reference repository; PostgreSQL persistence is not connected. Google Sign-In is disabled and reported as not-configured; email delivery is disabled with a gated local dev mailbox.
- Added redacted structured logging, env validation without echoing secret values, `.env.example`, strict TypeScript/ESLint/Vitest/RTL/Playwright setup, and `.github/workflows/ci.yml` (lint/typecheck/test/build; not yet run on GitHub Actions).
- Verification: `pnpm lint`, `pnpm typecheck`, `pnpm test` (46 tests), `pnpm build` pass; Playwright E2E 3/3 pass locally. No E2EE, cloud sync, collaboration, external storage, AI, paid services, OAuth registration, deployment, PR/merge, or `main` changes. Report: `docs/12-stage-01/STAGE_01_IMPLEMENTATION_REPORT.md`.
