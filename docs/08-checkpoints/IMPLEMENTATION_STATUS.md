# Implementation Status

Status vocabulary: Planned, In Progress, Implemented, Tested, Verified, Blocked, Not Verified. Do not conflate these states.

| Workstream | Target | Status | Evidence / blocker |
|---|---|---|---|
| App shell, theme, responsive navigation | Stage 01 | Tested | RTL shell/navigation/theme tests + Playwright desktop/tablet/mobile overflow and mobile dialog tests pass; Stage 01 accepted for foundation scope |
| Typed contracts (documents/projects/preferences/sync/auth/providers/errors) | Stage 01/02 | Tested | `packages/contracts` 8 Vitest tests pass; Stage 02 adds `code` format, language/favorite/lastOpenedAt/deletedAt/originalFilename/unsupportedFormat and editor preferences |
| Local-first persistence + schema migration | Stage 01/02 | Tested | `packages/local-db` 13 Vitest tests pass (close/reopen, v1→v2, optimistic conflict, scope isolation, migration/rollback, favorite/recent/duplicate/move/soft delete/restore/permanent delete, unknown content and 300k-char document persistence) |
| Guest mode + guest→account transition | Stage 01 | Tested | local-db migration tests + web RTL migration dialog test + Playwright E2E migration/logout pass; content stays local |
| Auth foundation (local API) | Stage 01 | Tested (local only) | `apps/api` 15 Vitest tests + Playwright real API login/session/reload/logout; in-memory reference store, not production persistence |
| Google Sign-In | Later stage | Blocked | Needs Owner OAuth app registration (O-2); adapter reports not-configured, UI disabled, API 501; no live test |
| Email delivery (verification/reset) | Later stage | Blocked | Needs email provider/credentials; disabled delivery default, local dev mailbox gated, contract + local tests only |
| PostgreSQL auth persistence | Stage 01/later | Not Verified | Drizzle schema compiled; no database connection, migration run, or integration test |
| Redacted observability | Stage 01 | Tested | `packages/observability` 5 tests + web/API test assertions that content/tokens/passwords/emails are absent from logs |
| CI workflow (lint/typecheck/test/build) | Stage 01/02 | Verified — Pass | Stage 01: GitHub Actions run `50413182248` on `e588a4848b2265f2259de680fe7adf3dac3bba94` passed. Stage 02 source: run `50452958441` on commit `490a3d696fc3b45b14af72ea402a4af162bd71d3` passed; root report commits `a769d2b`/`fb10c5e` passed runs `50455396760`/`50455555245`. Corrective commit `43b39287395a372f62dcb15d75f09bba8e64f4ad` passed CI run `50457224130` |
| Professional Notepad (Rich Text, Markdown, Plain Text) | Stage 02 | Tested — awaiting assistant review | Tiptap Rich Text toolbar/sanitization; CodeMirror 6 Markdown editor + sanitized GFM preview (mode editor/preview/split); Plain Text; status/stats; RTL 8 tests + E2E 3 tests pass locally; source commit `490a3d6`; CI run `50452958441` Pass; evidence `docs/13-stage-02/STAGE_02_IMPLEMENTATION_REPORT.md` |
| Code Editor (CodeMirror 6) | Stage 02 | Tested — awaiting assistant review | Approved language registry (28 options incl. JSX/TSX), dynamic highlighting, large-doc parser skip, go-to-line, language switch, truthful LSP-off status, find/replace, undo/redo, keyboard tabs, focus mode; E2E + RTL/unit tests pass locally; source commit `490a3d6`; CI run `50452958441` Pass |
| Document lifecycle, import/export, preservation | Stage 02 | Tested — awaiting assistant review | Create/open/rename/favorite/recent/duplicate/move/import/export/safe delete/trash restore/permanent delete; File/Favorites/Recent pages; unknown/binary/UTF-8/size validation; BOM/CRLF/Unicode byte-exact round-trip incl. edit; PDF via print dialog only; print popup opener isolation fixed and unit-tested (editor unit 24, total 81); local tests + E2E pass; source CI run `50452958441` Pass |
| Autosave, unsaved indicators, reload recovery | Stage 02 | Tested — awaiting assistant review | Debounced autosave (700 ms), save status/dirty indicators, conflict handling + save-as-copy, synchronous localStorage recovery snapshot, explicit restore/discard banner; unit + RTL + E2E pass; source CI run `50452958441` Pass |
| Responsive desktop/tablet/mobile + mobile accessory bar + accessibility | Stage 02 | Tested — awaiting assistant review | Desktop sidebar/dialog, mobile library/explorer dialogs, keyboard accessory bar, focus mode, ARIA/keyboard controls; E2E 390/820/1280 px no horizontal overflow; 4 screenshots inspected. Not independently audited |
| PWA manifest/service worker | Later stage | Not Verified | Not implemented |
| E2EE/key lifecycle | MVP | Design Ready for Independent Review (not implemented; Revision 4) | Stage 03A Revision 4 docs in `docs/14-security-architecture/` (threat model 52 threats T-01..T-52, crypto protocol design with wrapping construction/AAD byte-level, signed statement dengan prevHash/supersedes/reissues + genesis anchor + supersession replay semantik + pemulihan canonical suffix, initialWrapPub di account-genesis, format DRAFT/commit/abort/repair/retire rotasi + ack + rotation checkpoint, `TBD-INV-v1` inventory commitment + `inventorySetHash` himpunan efektif + waiver `retention-constrained` + gerbang retensi aman, key lifecycle with root/device separation, delegation, rotation state machine, lost vs compromised, key directory trust + matriks resolusi konflik, metadata inventory, independent review plan). Fixes audit findings F-19..F-20 (Revisi 4), F-17..F-18 (Revisi 3), F-13..F-16 (Revisi 2) dan F-01..F-12 (Revisi 1). No crypto dependency/implementation/schema/auth change; SEC-01..09 Not Run; independent review Not Performed; Stage 03B dependency-gated after independent design review + finalized crypto ADRs |
| Cross-device sync | MVP | Not Verified | Not implemented; Stage 04 |
| Basic Collaboration | MVP | Not Verified | Not implemented; Stage 05 |
| Google Drive | MVP | Not Verified | Contract boundary only; live provider test required Stage 06 |
| OneDrive | MVP | Not Verified | Contract boundary only; live provider test required Stage 06 |
| Dropbox | MVP | Not Verified | Contract boundary only; live provider test required Stage 06 |
| Nextcloud | MVP | Not Verified | Contract boundary only; live provider test required Stage 06 |
| AI consent boundary | MVP | Not Verified | AI provider not implemented; no content sent; Stage 07 |
| LSP/IntelliSense/diagnostics, terminal, debugger, execution, Git, extensions | Staged/later | Not Verified | Not implemented in Stage 02; UI states LSP is inactive |
| QA/release gates | MVP | Not Verified | Stage 02 local evidence, source CI pass, and corrective CI pass exist; assistant review pending; independent security review not performed; no production-readiness claim |

Change status only with verifiable commit, test, artifact, or review evidence.
