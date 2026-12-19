# Architecture Checkpoint

Canonical reference: docs/03-technical-architecture/Technical_Architecture_Final.md

Approved direction: Modular Monolith; Service Abstraction/Adapter; Local-First; portable/vendor-neutral; client-side E2EE; minimum server metadata; encrypted sync payload/key envelopes; idempotent operations and explicit conflicts; per-resource collaboration keys; four external providers and two storage modes.

Do not assume a crypto algorithm/key lifecycle is approved until specified and reviewed. Verify each provider independently. Advanced simultaneous co-editing/presence/cursors is roadmap, not Basic Collaboration acceptance.

## Stage 03A security architecture — Revision 1 (design only — not implemented/reviewed)

Canonical docs: `docs/14-security-architecture/THREAT_MODEL.md`, `CRYPTOGRAPHIC_PROTOCOL_DESIGN.md`, `KEY_LIFECYCLE_DESIGN.md`, `METADATA_INVENTORY.md`, `INDEPENDENT_SECURITY_REVIEW_PLAN.md`. Proposed direction for independent review: libsodium-wrappers-sumo behind a versioned `CryptoProvider` adapter as primary candidate (noble as secondary evaluation with cross test vectors; WebCrypto not as primary protocol foundation); XChaCha20-Poly1305 AEAD, X25519 (`crypto_scalarmult`) → HKDF-SHA-256 (`crypto_kdf_hkdf_sha256_extract/expand`) → XChaCha20-Poly1305 key wrapping with AAD + separate Ed25519 sender signature (`crypto_box`/sealed box banned for AAD objects), Ed25519 device/root signing, Argon2id passphrase KDF; byte-level envelope v1 with AAD = headerBytes, suite whitelist, failure-safe decryption. Key hierarchy: K-ACC-ROOT only in recovery material (not on working devices); per-device K-DEV-SIGN/K-DEV-ENC with device + delegation certificate and capabilities; versioned K-ACC-WRAP-<epoch> with draft→commit rotation and full re-wrap; K-RES/K-BACKUP wrapped to active epoch + K-REC-PUB; K-REC-X/K-REC-S recovery material; per-resource content keys; distinct lost vs compromised device procedures; signed key directory statement chain with pinned root fingerprint, SAS/out-of-band verification, rollback detection, disclosed split-view limitation (key transparency planned only); no admin backdoor. No crypto dependency, schema, auth, IndexedDB, or application source change in Stage 03A/Revision 1. Independent review has NOT been performed.

## Implemented Stage 01 module boundaries (Verified by build/tests, 2026-12-19)

- `apps/web`: React + Vite client. Feature folders under `src/features` (home, projects, placeholder pages, settings/account/migration). Shell uses Radix Dialog/Tabs, TanStack Router/Query, Zustand for UI state, Dexie-backed local repository. No document content is sent to the API or any provider.
- `apps/api`: Fastify service boundary. `AuthEngine` implements account/session lifecycle with password hashing (`scrypt`), hashed opaque tokens, HttpOnly cookies, lockout, reset/revoke; `InMemoryAuthRepository` is a local reference store only. `apps/api/src/db/schema.ts` defines Drizzle PostgreSQL tables (users, sessions, email_tokens) but PostgreSQL is **not connected or verified**. `GoogleOAuthAdapter` reports `not-configured` and refuses to fabricate login. Security headers, Origin check, and restricted CORS are applied.
- `packages/contracts`: Zod schemas/TypeScript contracts for documents, projects, preferences, canonical sync statuses, queue entries, auth (`AuthService`), storage/OAuth/AI provider adapters, and safe `AppError` payloads.
- `packages/local-db`: Dexie database `tbd-local` schema v2 with v1→v2 upgrade; `LocalWorkspaceRepository` enforces scope isolation and optimistic `baseVersion` conflict rejection; guest→account migration copies records with new IDs in one transaction, requires explicit confirmation and per-conflict resolution, verifies counts, rolls back on failure, and keeps guest source data.
- `packages/observability`: structured logger with recursive key redaction and token-pattern scrubbing. Errors omit stacks by default.
- Shared strict TypeScript config, ESLint flat config, Turbo pipeline (`build`, `lint`, `typecheck`, `test`, `dev`), and CI workflow lint→typecheck→test→build.

## Deliberate boundaries / not yet implemented

- No E2EE cryptography, key lifecycle, or `CryptoProvider` implementation in Stage 01; local content in IndexedDB is plaintext on-device and UI states this.
- No cloud sync engine, collaboration, external storage provider implementation, AI provider, or Admin Dashboard.
- No PWA manifest/service worker yet (architecture baseline for a later stage).
- Local auth persistence is in-memory only; JWT/bearer tokens are not stored in localStorage. Production email delivery is not configured.

## Implemented Stage 02 editor boundaries (Verified locally and in GitHub Actions CI; audit correction awaiting assistant review)

- `packages/contracts`: `DocumentFormat` extended with `"code"`; documents add `language`, `favorite`, `lastOpenedAt`, `deletedAt`, `originalFilename`, `unsupportedFormat` with defaults for legacy rows. Preferences add editor settings and per-workspace open-tab/active IDs.
- `packages/local-db`: Dexie schema stays v2 (new document fields are not indexed; rows normalized on read). `LocalWorkspaceRepository` adds favorite/recent/open tracking, duplicate with unique title, project move (update transaction covers `documents + projects`), soft delete, restore, and confirmed permanent delete; unknown-format fields and content are preserved.
- `apps/web/src/features/editors`: Tiptap/ProseMirror for Rich Text (HTML sanitized before save/export), CodeMirror 6 for Markdown/Plain Text/Code with on-demand language parsers (approved language registry, legacy modes fallback, parser skip above 500k chars), custom accessible find/replace bar, shared session hook (`useEditorSession`) for autosave/tabs/recovery/close protection, document library/tabs/mobile accessory components, and `EditorWorkspace` page composition.
- Import/export module: byte validation rejects empty/binary (NUL)/invalid UTF-8/oversized (>2,000,000 bytes/characters) files before writing; UTF-8 BOM and CRLF/CR/Unicode are preserved; CodeMirror LF normalization is reversed with `toLf`/`applyLineEnding`; unknown formats are stored as code without conversion. Exports: raw `.md`, sanitized HTML, plain text, original code file, and print-only HTML for browser PDF dialog (no PDF library). `printExportArtifact()` opens a popup without the `noopener` feature flag, sets `popup.opener = null` before writing sanitized content, and returns `false` only for a genuinely blocked popup.
- Recovery: synchronous localStorage snapshot `tbd:recovery:v1:<scope>:<documentId>` saved on unload/pagehide/hidden-save-failure and dirty close-without-saving; explicit restore/discard banner; cleared on successful save. IndexedDB remains source of truth.
- Routing/pages: `/notepad` and `/code-editor` accept `?doc=<id>`; `/files`, `/favorites`, `/recent` render real local library pages; local trash restore/permanent delete UI lives in `/files`. Focus mode is local UI state in the shell store and is reset on editor unmount.
- Boundaries unchanged: no E2EE, cloud sync, collaboration, external provider file operations, AI, LSP/IntelliSense/diagnostics, terminal/debugger/execution, Git, or extensions in Stage 02. Local content is plaintext on-device.

Record ADR, reason, dependencies, security impact, and evidence for every architecture change.
