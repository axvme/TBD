Unified Workspace for Writing, Coding, and AI-Powered Work

An AI-first workspace combining professional writing, coding, and AI-assisted workflows in one unified environment.

Product Philosophy

AI-First Workspace, Professional Editor.

AI is designed to assist users, not take control of their work.

The Professional Notepad and Professional Code Editor must remain useful independently of AI availability.

Core Components

1. Professional Notepad

A professional writing environment supporting:

* Rich Text.
* Markdown.
* Plain Text.

2. Professional Code Editor

A professional code-editing environment designed for structured projects, development workflows, and extensibility.

3. AI Workspace

AI-powered capabilities:

* AI Assistant.
* AI Editor.
* AI Agent.

AI capabilities are designed to support user-controlled workflows.

Core Principles

The project follows:

Free First, BYOK Enabled, Community Supported.

Key principles:

* No subscription or premium feature tiers.
* No advertisements.
* No AI credit system.
* No automatic paid usage or billing.
* No automatic paid fallback.
* Development AI and development infrastructure target Rp0; Product AI provider choice remains user-controlled and may be free or paid with explicit consent.
* Local-First and offline-capable workflows.
* Cloud-Ready and portable architecture.
* User-owned data and privacy-conscious design.
* User control over BYOK credentials and configuration.
* Owner control over Built-in AI availability and operational limits.
* Development AI is separate from Product AI.
* Voluntary community donations without additional product privileges.

Documentation

The repository contains the project’s strategic, product, technical, design, and development documentation.

Start with these documents:

Document	Location
Product Vision & Strategy	docs/01-product-vision/Product_Vision_Strategy.md
Product Requirements	docs/02-product-requirements/PRD_Final.md
Technical Architecture	docs/03-technical-architecture/Technical_Architecture_Final.md
UI/UX Specification	docs/04-ui-ux/UI_UX_Specification_Final.md
Development Master Prompt	docs/05-development/DEVELOPMENT_MASTER_PROMPT.md
Project Index	docs/PROJECT_INDEX.md
Security Architecture (Stage 03A Revision 7, design only; internal AI review, not independent audit)	docs/14-security-architecture/
AI Onboarding	docs/AI_ONBOARDING.md

Read docs/PROJECT_INDEX.md to understand the documentation structure, authority, versions, and status.

AI coding agents should follow docs/AI_ONBOARDING.md before starting development work.

Development Status

This repository is under active development.

Implementation status, completed features, known issues, and release readiness must be based on verified repository state and current project checkpoints.

A feature described in documentation must not automatically be assumed to be implemented or ready for use.

Development Principles

Development must:

* Follow approved product requirements and technical architecture.
* Preserve user data and unsynchronized changes.
* Keep AI features optional and user-controlled.
* Protect BYOK credentials.
* Avoid unnecessary vendor lock-in.
* Maintain quality, security, and test coverage.
* Keep documentation and implementation synchronized.
* Use context-efficient, request-efficient, and token-efficient workflows.
* Preserve project continuity through checkpoints and handoffs.

Community Support

The project may accept voluntary community donations to support its continued development.

Donations are voluntary and do not provide:

* Additional product privileges.
* Paid feature access.
* Exclusive functionality.
* Preferential treatment.
* Additional AI quotas.

Community support must be communicated transparently.

Repository Documentation

For the complete documentation structure and navigation, see:

docs/PROJECT_INDEX.md

For AI coding agent instructions, see:

docs/AI_ONBOARDING.md

Development (Stage 02 local editors)

Requirements: Node.js 22+, pnpm 9.15.4 (Corepack or `npm install -g pnpm@9.15.4`).

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Local development:

- Copy `.env.example` to `.env` if you need to change local settings. Never put secrets in `VITE_*` variables.
- `pnpm dev` starts the web app (http://localhost:5173) and the local API (http://localhost:3001).
- Guest/local mode works without the API. The API is an in-memory local auth reference for Stage 01; accounts and sessions do not survive an API restart.
- Stage 02 adds local-first Professional Notepad (Rich Text, Markdown, Plain Text) and Code Editor (CodeMirror 6) with local document lifecycle, import/export, autosave, and reload recovery. AI, LSP, terminal, debugger, and code execution are not active.
- Email delivery, Google Sign-In, E2EE, cloud sync, collaboration, external storage, and AI Workspace are not active. See `docs/13-stage-02/STAGE_02_IMPLEMENTATION_REPORT.md` (Stage 02) and `docs/12-stage-01/STAGE_01_IMPLEMENTATION_REPORT.md` (Stage 01).

End-to-end tests (Playwright Chromium):

```bash
pnpm build
pnpm --filter @tbd/web exec playwright install chromium
pnpm test:e2e
```

Repository structure: `apps/web`, `apps/api`, `packages/contracts`, `packages/local-db`, `packages/observability`. CI workflow: `.github/workflows/ci.yml` (lint, typecheck, test, build). Stage 02 includes Playwright E2E in `apps/web/e2e/app.spec.ts` and `apps/web/e2e/editors.spec.ts`. Stage 02 source commit `490a3d6` and the repository-root reports are on branch `docs/cross-document-audit-2026-12`; GitHub Actions CI passed. The Stage 02 audit correction (commit `43b3928`) fixes the print/PDF popup flow and reconciles reports; local checks pass and GitHub Actions CI run `50457224130` succeeded. No E2EE, cloud sync, or production-readiness claim is made.
