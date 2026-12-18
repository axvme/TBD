# Stage 07 — AI Workspace, Provider Separation, and Consent

**Status:** Draft — Pending Owner Approval. **Execution:** Prohibited until this stage and provider/cost scope are approved.

## Objective and prerequisites
Implement AI Assistant, AI Editor and AI Agent with user control, E2EE boundary, Built-in AI/BYOK separation and cost transparency. Requires Stage 03 AI consent boundary and approved provider/privacy/cost contracts.

## Read first
PRD AI Workspace/Built-in AI/BYOK/privacy; Technical Architecture AI orchestration/provider/security; UI/UX AI consent; approved ADRs; QA security plan.

## Tasks
1. Implement the three AI roles within approved product scope.
2. Separate Built-in AI, BYOK and Development AI credentials, routing, permissions, logs, settings and costs.
3. Secure BYOK secrets; Owner/Admin/collaborators cannot read them.
4. Implement vendor-neutral provider/model adapters and capability discovery.
5. Before E2EE plaintext transfer, show resource/context, provider, model, purpose and privacy impact; require explicit authorization.
6. Send minimum approved context only. No silent adjacent context, background decryption, plaintext logging/indexing/retry/fallback.
7. Require renewed consent when recipient, purpose or scope changes.
8. Show costs/usage. Product users may choose free or paid models with transparent consent; no automatic paid fallback/billing.
9. Preserve document versions and require confirmation before material AI changes.
10. Protect against prompt injection, untrusted context, unauthorized tools and data exfiltration.

## Exclusions
Development AI remains separate and free-first/Rp0 unless Owner approves otherwise. AI is not required for core Notepad/Code Editor. A configured key alone is not consent to transmit content.

## Acceptance and evidence
AI roles respect permissions; Built-in AI/BYOK separate; BYOK secrets private; E2EE content requires scoped consent; denied/cancelled consent prevents transfer; provider/model/scope changes trigger consent; changes reviewable/reversible. Test network payloads, consent, secrets, fallback, prompt injection, tool authorization and cost controls.

## Stop conditions and approvals
Stop on plaintext leakage, BYOK exposure, unapproved paid request/fallback, unauthorized tool execution or silent document mutation. Owner approval of stage/provider/cost scope; paid APIs, accounts, commit, merge and deployment separately approved.