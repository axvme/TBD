# Handoff

## Task and status
- Stage 02 — Inti Professional Notepad dan Code Editor: **Executed — koreksi audit selesai; menunggu review assistant** (2026-12-19). Source is committed/pushed (`490a3d696fc3b45b14af72ea402a4af162bd71d3`); CI run `50452958441` passed.
- Stage 01 — Fondasi Aplikasi dan Platform Local-First: **Reviewed — accepted for foundation scope** (2026-12-19).
- Stage 00 was previously executed/reviewed; its `STAGE_00_REVIEW_BUNDLE.md` remains the archival snapshot.
- Stage 03A — Cryptographic Design & Security Readiness, **Revision 4**: **Executed — Design Ready for Independent Review** (2026-12-19, base `5c20290d0ef6298b3ac586926f8c959a41b3bcf8`). Deliverables: `docs/14-security-architecture/{THREAT_MODEL,CRYPTOGRAPHIC_PROTOCOL_DESIGN,KEY_LIFECYCLE_DESIGN,METADATA_INVENTORY,INDEPENDENT_SECURITY_REVIEW_PLAN}.md`; `docs/05-development/stages/STAGE_03_E2EE.md` split into 03A/03B. Revision 4 fixes audit findings F-19..F-20: inventory freshness and offline rotation safety (five separated properties; freeze checkpoint after DRAFT bound by ACK; effective-set `inventorySetHash`; waiver only `retention-constrained` commit, never proof of no uncommitted resources nor retirement authority; `wrap-rotation-retire` with `reconciled`/explicit `user-forced`; ordinary cleanup vs security retirement; grace period only a minimum wait; old epoch retained until reconciliation or forced retirement; deterministic reconnect/recovery/repair; inventory ownership per origin; sync/rotation eligibility) and canonical suffix recovery after same-sequence supersession (immutable evidence; canonical prefix, orphaned suffix, classification, `reissues` at new `directorySeq`/`prevHash`, root/device authority with user confirmation, genesis replay, atomic persistence, withholding/split-view, fail-closed). Revision 3 fixed audit findings F-17..F-18: authenticated rotation inventory completeness (per-device signed `TBD-INV-v1` commitment chain, manifest = union of active-device commitments, `inventorySetHash`, ACK attesting `inventoryVerified`/`manifestCoversInventory`, offline waiver never weakening completeness, `wrap-rotation-repair`, retirement gate before old keys/envelopes retire) and deterministic semantic supersession over the immutable chain (canonical chain selection, supersession closure, dependent invalidation, genesis replay, state reconstruction for devices that already accepted a superseded statement, and same-sequence rules with fail-closed when unresolved). Revision 2 fixed F-13..F-16: `prevHash` inside the signed canonical statement payload + genesis anchor + local chain state verification; `initialWrapPub` in root-signed `account-genesis` + grant public-key check; authenticated rotation state machine `IDLE → DRAFT → COMMITTED`/`ABORTED` with signed draft/commit/abort + signed acks + manifest/ack set/offline waiver; deterministic fail-closed conflict resolution matrix (8 cases). Revision 1 fixes F-01..F-12: K-ACC-ROOT not on working devices, device/delegation certificates + capabilities, K-ACC-WRAP-<epoch> rotation with full re-wrap, explicit X25519 → HKDF-SHA-256 → XChaCha20-Poly1305 + AAD wrapping (no `crypto_box`/sealed box), lost vs compromised device procedures, pinned key directory fingerprint/TOFU/SAS/out-of-band and disclosed split-view limitation. Threat model now 52 threats (T-01..T-52). Documentation only; no source/dependency/schema/auth/IndexedDB change. Independent review: Not Performed.
- Stage 03B (implementation) has not started; it requires independent design review completion, resolution of design findings, and finalized crypto ADRs confirmed by reviewer. Independent security review is mandatory before Stage 03 acceptance.

## Repository state
- Repository: axvme/TBD.
- Authorized working branch: `docs/cross-document-audit-2026-12`; remote tip before Stage 02: `09c11afbbe3182fa3c8633bcfe62c463c7699ecd`.
- Stage 02 source commit: `490a3d696fc3b45b14af72ea402a4af162bd71d3` on `docs/cross-document-audit-2026-12`; root reports added in commits `a769d2b` (Stage 02) and `fb10c5e` (Stage 01). Audit correction (print/PDF popup flow, report reconciliation, CI evidence): commit `43b39287395a372f62dcb15d75f09bba8e64f4ad`, GitHub Actions CI run `50457224130` conclusion `success`. `main` remains `a2b39f6d9bc7cfe87ffce295e4b178cc18e54d23`.
- Stage 01 was committed/pushed to `docs/cross-document-audit-2026-12` after verification; `main` was not touched. No PR, merge, or deployment was created.
- Working tree note: individual `docs/11-stage-00/*` files remain untracked in the Freebuff workspace and were intentionally not part of Stage 01/02 commits. Ignored `.tools/` holds local VM workarounds and screenshots; do not commit it.
- No unrelated user changes were overwritten.

## Stage 02 deliverables
- Contracts/local data: extended `DocumentFormat` with `"code"`; added language/favorite/lastOpenedAt/deletedAt/originalFilename/unsupportedFormat with safe defaults; editor preferences; Dexie schema remains v2 with normalization on read; repository lifecycle methods (favorite/recent/open/duplicate/move/soft delete/restore/permanent delete), transaction fix for project moves.
- Web editors: `apps/web/src/features/editors/` modules for language registry (`languages.ts`), Markdown pipeline (`markdown.ts`), Rich Text sanitization/export (`rich-text.ts`), text stats/line-ending helpers (`text-stats.ts`), recovery snapshots (`recovery.ts`), import/export (`import-export.ts`), search helpers (`search.ts`), components (`CodeMirrorEditor`, `RichTextEditor`, `FindReplaceBar`, `DocumentLibrary`, `DocumentTabs`, `MobileAccessoryBar`, `useEditorSession`, `EditorWorkspace`). Audit correction: `printExportArtifact()` opens the popup without `noopener`, sets `popup.opener = null` before writing sanitized HTML, and returns `false` only for a genuinely blocked popup.
- Library pages: `apps/web/src/features/library/DocumentListPages.tsx` (File with local trash, Favorites, Recent); router wired to real notepad/code-editor routes with `?doc=` support.
- Integration: updated `AppShell`, shell store (dirty status + focus mode), Home/Projects/Settings copy, query keys, global theme/syntax/editor styles; added Tiptap 2.11.5, CodeMirror 6 packages, marked/marked-highlight, highlight.js, DOMPurify, Radix Dropdown Menu dependencies.
- Tests: `apps/web/src/features/editors/editors.test.ts` (24 unit tests after audit correction, including print popup success/opener isolation and blocked popup), `apps/web/src/test/editors.test.tsx` (8 RTL tests), `apps/web/src/test/setup.ts` (CodeMirror jsdom polyfills), `apps/web/e2e/editors.spec.ts` (5 E2E tests), extended `packages/local-db/src/local-db.test.ts` (13 tests).
- Docs/checkpoints: `docs/13-stage-02/STAGE_02_IMPLEMENTATION_REPORT.md`; updated README Development section, PROJECT_INDEX, PROJECT_STATE, ARCHITECTURE, IMPLEMENTATION_STATUS, TASK_LOG, CHANGELOG, NEXT_TASK, HANDOFF, KNOWN_ISSUES.

## Implemented behavior (verified locally)
- Notepad: Rich Text (Tiptap toolbar, sanitization, tables, task lists, links), Markdown (CodeMirror + sanitized GFM preview, editor/preview/split persisted), Plain Text; word/character/reading stats; line ending/encoding status.
- Code Editor: CodeMirror 6 with approved language list, dynamic syntax highlighting (skipped above 500k chars), tabs with keyboard navigation, find/replace (case/regex), undo/redo, go-to-line, language select, truthful "LSP: tidak aktif" status, focus mode + Escape.
- Lifecycle: create/open/rename/favorite/recent/duplicate/move project/import/export; soft delete to local trash with restore and confirmed permanent delete; File/Favorites/Recent pages with links to editors.
- Preservation: unknown/unsupported text imported as `code` with warnings/original filename; UTF-8 BOM, CRLF/CR, and Unicode preserved before and after editing; CodeMirror normalizes to LF internally but `toLf`/`applyLineEnding` restore original EOL style; binary/invalid UTF-8/empty/oversized imports rejected without touching original file; code export preserves original filename/content.
- Autosave/recovery: 700 ms debounce, saved/dirty/saving/error states, conflict handling + save-as-copy, recovery snapshot in localStorage with explicit restore/discard banner, cleared after successful save.
- Export: Markdown `.md`, sanitized HTML, plain `.txt`, original code file, and print/PDF via browser print dialog only (honest label; blocked popup reported).
- Responsive/accessibility: desktop sidebar, tablet/mobile dialogs, mobile keyboard accessory bar, ARIA/keyboard controls, no horizontal overflow at 390/820/1280 px.
- AI remains optional/offline; no content sent to AI or server.

## Verification evidence (commands and results)
### Initial local verification (before commit)
- `pnpm lint`: Pass (0 errors/warnings in Stage 02 code).
- `pnpm typecheck`: Pass (5 packages).
- `pnpm test`: Pass — 80 Vitest tests (contracts 8, observability 5, local-db 13, api 15, web 39 = app 8 + editor unit 23 + editor RTL 8).
- `pnpm build` with `VITE_API_BASE_URL=http://127.0.0.1:3001`: Pass (5 packages; Vite chunk-size warning remains).
- Playwright E2E: Pass — 8/8 Chromium headless (`e2e/app.spec.ts` 3 + `e2e/editors.spec.ts` 5) against local preview + local Fastify API. Includes BOM/CRLF/emoji unknown file exact export before and after edit.
- Visual review: 4 Playwright screenshots inspected (Markdown desktop light split/preview, Code Editor desktop dark, Rich Text mobile 390 px, Code Editor tablet 820 px); saved only under ignored `.tools/shots/`.
- Preview: Vite dev server on port 3000 shown in preview panel.
- Environment workaround: after VM restart, Playwright Chromium was reinstalled locally and E2E used `LD_LIBRARY_PATH`/`FONTCONFIG_FILE` under ignored `.tools/`; nothing was committed. Dev server stopped on runner restart; start it again with `cd apps/web && pnpm exec vite --host 0.0.0.0 --port 3000 --strictPort`.
- GitHub Actions CI: Stage 02 source commit `490a3d696fc3b45b14af72ea402a4af162bd71d3` passed in run `50452958441`; root report commits `a769d2b` and `fb10c5e` passed in runs `50455396760` and `50455555245`. Stage 01 run `50413182248` passed on `e588a4848b2265f2259de680fe7adf3dac3bba94`.

### Audit correction verification (2026-12-19)
- `pnpm lint`: Pass.
- `pnpm typecheck`: Pass (5 packages).
- `pnpm test`: Pass — 81 Vitest tests (contracts 8, observability 5, local-db 13, api 15, web 40 = app 8 + editor unit 24 + editor RTL 8).
- `pnpm build` with `VITE_API_BASE_URL=http://127.0.0.1:3001`: Pass.
- Playwright E2E: Pass — 8/8 (3 Stage 01 + 5 Stage 02).
- Corrective commit `43b39287395a372f62dcb15d75f09bba8e64f4ad`; GitHub Actions CI run `50457224130` conclusion `success`.

## Deferred / not active (do not claim otherwise)
- E2EE/key lifecycle, cloud sync/offline queue engine, Basic Collaboration, external storage providers, AI Workspace/BYOK, Admin Dashboard, PWA manifest/service worker, LSP/IntelliSense/diagnostics, terminal/debugger/execution/Git/extensions, direct PDF library, independent security review.
- Live Google OAuth, production email delivery, PostgreSQL persistence unchanged from Stage 01 (local in-memory auth reference).
- Local content remains plaintext in IndexedDB until Stage 03; UI warns users not to store production secrets yet.
- Tab/active preference writes are asynchronous to IndexedDB; an immediate reload right after switching tabs (within a few hundred ms) may restore the previous active tab. E2E waits for flush before reload.
- Preferences are per device (key `"app"`), not yet per account scope.

## Next action
Assistant reviews Stage 02 evidence and the Stage 03A Revision 4 security architecture docs (threat model, crypto design, key lifecycle, metadata inventory, review plan). Next: obtain independent design review (assistant to prepare package and propose free/community reviewer route; Owner decides any external contact/funding), resolve findings, finalize crypto ADRs with reviewer confirmation, then run Stage 03B separately. Stage 03B does not start automatically; no E2EE, cloud sync, or production-readiness claim is made.

## Separate action boundaries
No permission was inferred or used for paid services, billing/upgrade, OAuth/app registration, destructive actions, merge to `main`, or deployment. Assistant owns routine technical decisions, reviewer research, token-broker design, and preparation of CI/branch-protection recommendations. Owner action remains necessary only for separate external consequences such as OAuth app registration, paid funding/hosting/billing, GitHub settings requiring Owner authority, merge, and deployment.
