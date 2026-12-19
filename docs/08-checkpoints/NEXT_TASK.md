# Next Task

## Immediate action
Stage 03A (Cryptographic Design & Security Readiness) **Revision 6** is **Executed — Internal AI Security Design Review Completed — Findings Pending Remediation** (documentation only; base `bb7cf09a4e032b28e6d939f62fb56a55badbffe4`; Revision 5 base `f0f814e572b81711570fb30f6075bce744c55c9e`). Deliverables: `docs/14-security-architecture/THREAT_MODEL.md` (52 threats T-01..T-52), `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md` (wrapping construction, byte-level envelope v1, KDF table, canonical signed statement with `prevHash`/`supersedes`/`reissues`, `initialWrapPub`, rotation draft/commit/abort/repair/retire + ack format, `TBD-INV-v1` inventory commitment + rotation checkpoint/kesegaran, waiver `retention-constrained`, supersession replay semantics + canonical suffix recovery), `KEY_LIFECYCLE_DESIGN.md` (K-ACC-ROOT separation, delegation, rotation state machine with authenticated inventory completeness/freshness and safe retirement gate, lost vs compromised, key directory trust + conflict-resolution matrix + semantic supersession + suffix recovery), `METADATA_INVENTORY.md`, `AI_SECURITY_DESIGN_REVIEW_PLAN.md`, `AI_SECURITY_DESIGN_REVIEW_REPORT.md`, `AI_SECURITY_FINDINGS_REGISTER.md`, `AI_SECURITY_REVIEW_CHECKPOINT.md`; `docs/05-development/stages/STAGE_03_E2EE.md` split into 03A (design) and 03B (implementation). Revision 6 remediates Medium AI-04/AI-05/AI-06/AI-09 to `FIXED_PENDING_REVIEW` (waiver/challenge, abort/race + liveness expiry, `TBD-HEAD-v1`/evidence exchange, `TBD-LIMITS-v1` + hash-chained pagination); Revision 5 runs internal AI security design review (13 findings AI-01..AI-13: 0 Critical, 3 High FIXED_PENDING_REVIEW, 6 Medium, 3 Low, 1 Informational) and fixes AI-01..AI-03; Revision 4 fixed F-19..F-20; Revision 3 fixed F-17..F-18; Revision 2 fixed F-13..F-16; Revision 1 fixed F-01..F-12. Independent human review: Not Performed (not mandatory); internal AI review is not an independent audit; no E2EE implemented or claimed.

Next action: assistant re-reviews Revision 6 remediation of Medium AI-04/AI-05/AI-06/AI-09 (now FIXED_PENDING_REVIEW) together with AI-01..AI-03/AI-12; adds test vectors/benchmark as ADR inputs; validates provisional `TBD-LIMITS-v1` and `expiresAt` policy. Sequence: verify findings with evidence → test plan available → finalize crypto ADRs → Stage 03B. Stage 03B must not start before that. Stage 02 review items remain unchanged from the prior checkpoint.

Stage 02 source commit: `490a3d696fc3b45b14af72ea402a4af162bd71d3`; GitHub Actions CI run `50452958441` conclusion `success`. Root report commits `a769d2b` and `fb10c5e` also passed CI (`50455396760`, `50455555245`). `main` was not changed.

The audit correction fixes the print/PDF popup flow and reconciles reports. Corrective commit `43b39287395a372f62dcb15d75f09bba8e64f4ad`; GitHub Actions CI run `50457224130` conclusion `success`. Do not commit or delete untracked `docs/11-stage-00/`.

Stage 03 (`docs/05-development/stages/STAGE_03_E2EE.md`) must not start automatically. It remains dependency-gated and requires its own prompt. Internal AI security design review findings Critical/High must be handled before Stage 03B and acceptance gate; independent human review is not mandatory.

## Stage 02 result summary
- Executed in Freebuff on 2026-12-19 from base `09c11afbbe3182fa3c8633bcfe62c463c7699ecd` on local branch `freebuff/fb99e7f3639d9bba1c387a5f`.
- Implemented local Professional Notepad (Rich Text via Tiptap, Markdown editor + sanitized GFM preview, Plain Text), Code Editor core (CodeMirror 6, language registry/highlighting, tabs, search/replace, undo/redo, language selection, status), document lifecycle, import/export, safe delete/trash, autosave, recovery snapshots, responsive/mobile UI, focus mode, and accessibility/keyboard handling.
- Unknown/unsupported text files are preserved exactly, including UTF-8 BOM, CRLF/CR, and Unicode, before and after editing. Binary, invalid UTF-8, empty, and oversized imports are rejected with explicit messages without changing the original file.
- Initial local verification passed: `pnpm lint`, `pnpm typecheck`, 80 Vitest tests, `pnpm build`, 8/8 Playwright E2E tests (3 Stage 01 + 5 Stage 02); four screenshots inspected; dev server preview shown on port 3000. GitHub Actions CI later passed on the source commit (`50452958441`).
- Audit correction local verification passed: `pnpm lint`, `pnpm typecheck`, 81 Vitest tests (editor unit 24), `pnpm build`, 8/8 Playwright E2E; print popup success/opener-isolation test added, sanitized export tests remain intact.
- Not run / deferred honestly: E2EE, cloud sync, collaboration, external storage, AI Workspace, LSP/terminal/debugger/execution/Git/extensions, direct PDF generation (print dialog only), PostgreSQL persistence, production email delivery, live Google Sign-In, PWA manifest/service worker, independent human security review (not mandatory; internal AI design review findings pending).

## Required evidence for review / commit
- Use the actual report and command results in `docs/13-stage-02/STAGE_02_IMPLEMENTATION_REPORT.md` and root `STAGE_02_IMPLEMENTATION_REPORT.md`; corrective commit `43b39287395a372f62dcb15d75f09bba8e64f4ad` and corrective CI run `50457224130` are recorded there.
- Confirm working tree excludes `docs/11-stage-00/`, `.tools/`, `dist/`, test results, and other ignored artifacts before commit.
- Keep no claims of E2EE/sync/provider file ops/AI/LSP or production readiness before their stages and gates.

## Assistant-owned preparation and separate Owner actions
- Assistant: verify the internal AI security design review findings register (AI-01..AI-06/AI-09/AI-12 FIXED_PENDING_REVIEW; AI-07/08/10/11/13 UNVERIFIED evidence), then finalize crypto ADRs; prepare/run Stage 03B prompt separately after Critical/High are handled and the acceptance gate is met.
- Assistant: AI review is internal and not an independent audit; independent human review is not mandatory and requires no external contact.
- Assistant: review Stage 02 evidence and decide acceptance; accept or request corrections.
- Assistant: do not treat external auditor search as a dependency; any paid engagement would still require Owner approval before spending.
- Assistant: design the Fastify backend OAuth token-broker approach and least-privilege provider scopes for Stage 06; no app registration or live provider access in Stage 02.
- Assistant: keep Built-in AI disabled until its security, privacy, and control-plane requirements are ready; this is the safe implementation default, not a new Owner decision.
- Assistant: prepare branch-protection recommendation after CI checks are stable. Any GitHub settings change requiring Owner authority will be presented separately.
- Owner action only when needed: OAuth app registration/credentials; explicit approval for paid infrastructure, hosting, reviewer funding, billing, merge, or deployment. These are not Stage 02 blockers.
