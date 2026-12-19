# Implementation Status

Status vocabulary: Planned, In Progress, Implemented, Tested, Verified, Blocked, Not Verified. Do not conflate these states.

| Workstream | Target | Status | Evidence / blocker |
|---|---|---|---|
| App shell, theme, responsive navigation | Stage 01 | Tested | RTL shell/navigation/theme tests + Playwright desktop/tablet/mobile overflow and mobile dialog tests pass; not yet reviewed by assistant |
| Typed contracts (documents/projects/preferences/sync/auth/providers/errors) | Stage 01 | Tested | `packages/contracts` 8 Vitest tests pass |
| Local-first persistence + schema migration | Stage 01 | Tested | `packages/local-db` 10 Vitest tests pass (close/reopen, v1→v2, optimistic conflict, scope isolation, migration/rollback) |
| Guest mode + guest→account transition | Stage 01 | Tested | local-db migration tests + web RTL migration dialog test + Playwright E2E migration/logout pass; content stays local |
| Auth foundation (local API) | Stage 01 | Tested (local only) | `apps/api` 15 Vitest tests + Playwright real API login/session/reload/logout; in-memory reference store, not production persistence |
| Google Sign-In | Later stage | Blocked | Needs Owner OAuth app registration (O-2); adapter reports not-configured, UI disabled, API 501; no live test |
| Email delivery (verification/reset) | Later stage | Blocked | Needs email provider/credentials; disabled delivery default, local dev mailbox gated, contract + local tests only |
| PostgreSQL auth persistence | Stage 01/later | Not Verified | Drizzle schema compiled; no database connection, migration run, or integration test |
| Redacted observability | Stage 01 | Tested | `packages/observability` 5 tests + web/API test assertions that content/tokens/passwords/emails are absent from logs |
| CI workflow (lint/typecheck/test/build) | Stage 01 | Verified — Pass | GitHub Actions run `50413182248` on commit `e588a4848b2265f2259de680fe7adf3dac3bba94`; install, lint, typecheck, test, build all succeeded |
| PWA manifest/service worker | Later stage | Not Verified | Not implemented in Stage 01 |
| Notepad | MVP | Not Verified | Placeholder only; Stage 02 |
| Code Editor | MVP | Not Verified | Placeholder only; Stage 02 |
| E2EE/key lifecycle | MVP | Not Verified | Not implemented; security review/evidence required before Stage 03 |
| Cross-device sync | MVP | Not Verified | Not implemented; Stage 04 |
| Basic Collaboration | MVP | Not Verified | Not implemented; Stage 05 |
| Google Drive | MVP | Not Verified | Contract boundary only; live provider test required Stage 06 |
| OneDrive | MVP | Not Verified | Contract boundary only; live provider test required Stage 06 |
| Dropbox | MVP | Not Verified | Contract boundary only; live provider test required Stage 06 |
| Nextcloud | MVP | Not Verified | Contract boundary only; live provider test required Stage 06 |
| AI consent boundary | MVP | Not Verified | AI provider not implemented; no content sent; Stage 07 |
| QA/release gates | MVP | Not Verified | Evidence required |

Change status only with verifiable commit, test, artifact, or review evidence.
