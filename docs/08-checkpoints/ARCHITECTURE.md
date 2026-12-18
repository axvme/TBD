# Architecture Checkpoint

Canonical reference: docs/03-technical-architecture/Technical_Architecture_Final.md

Approved direction: Modular Monolith; Service Abstraction/Adapter; Local-First; portable/vendor-neutral; client-side E2EE; minimum server metadata; encrypted sync payload/key envelopes; idempotent operations and explicit conflicts; per-resource collaboration keys; four external providers and two storage modes.

Do not assume a crypto algorithm/key lifecycle is approved until specified and reviewed. Verify each provider independently. Advanced simultaneous co-editing/presence/cursors is roadmap, not Basic Collaboration acceptance.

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

Record ADR, reason, dependencies, security impact, and evidence for every architecture change.
