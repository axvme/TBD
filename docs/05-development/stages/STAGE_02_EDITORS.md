# Stage 02 — Professional Notepad and Code Editor Core

**Status:** Draft — Pending Owner Approval. **Execution:** Prohibited until this stage is explicitly approved.

## Objective and prerequisites
Deliver Notepad Rich Text, Markdown, Plain Text and Code Editor core flows, usable without AI and preserving local data. Requires Stage 01 acceptance and approved editor/file-format decisions.

## Read first
PRD Notepad/Code Editor/file-management; Technical Architecture editor/runtime; UI/UX editor/mobile/keyboard; Development Master Prompt; QA matrix and checkpoints.

## Tasks
1. Implement the three Notepad modes and agreed Code Editor core.
2. Implement approved language support, highlighting, tabs, search/replace, undo/redo, language selection and status.
3. Implement document lifecycle: create/open/rename/favorite/recent/import/export and safe delete.
4. Preserve unknown/unsupported file content; never silently transform or discard.
5. Implement autosave/local persistence, unsaved indicators and reload recovery.
6. Implement desktop/tablet/mobile layouts and mobile keyboard accessory behavior.
7. Keep AI optional; editors remain usable offline and with AI disabled.
8. Add accessibility, keyboard, large-document and performance coverage.

## Exclusions
Do not claim E2EE before Stage 03, cloud sync/collaboration/provider file operations, or unsupported runtime features (terminal/debugger/LSP/extensions).

## Deliverables and acceptance
Working local editors, format/language registry, lifecycle, import/export, responsive UI and tests. All three Notepad modes and agreed Code Editor flows work locally; no silent data corruption; save/error states are truthful; desktop/mobile tests pass.

## Tests and stop conditions
Editing, history, tabs, persistence, import/export, language mapping, keyboard, responsive, accessibility and corruption/recovery tests. Stop if conversion risks data loss or unapproved services/runtime are required.

## Approvals
Owner approval of Stage 02; separate approval for scope changes, paid services, commit, merge and deployment.