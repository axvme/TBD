# Next Task

## Immediate action
Stage 00 review bundle has been retrieved from GitHub and reviewed. The review found no reason to change the approved stage order. The next implementation task is Stage 01:
`docs/05-development/stages/STAGE_01_PLATFORM_FOUNDATION.md`.

Stage 01 prompt was clarified to remove redundant approval gates and to let local-first foundation work proceed without waiting for OAuth registration, production email delivery, or hosting.

## Stage 00 review status
- Review source: `STAGE_00_REVIEW_BUNDLE.md` at the working branch.
- Stage 00 was validation/planning only; it correctly did not create application source code.
- The bundle is present in GitHub. The individual `docs/11-stage-00/*` source artifacts were not found as separate GitHub files at review time; the bundle is the available archival copy.
- Provider capability findings are documentation research only; no live OAuth/provider tests were performed.
- No E2EE design is approved or security-verified. Crypto ADRs remain drafts and require independent specialist review before Stage 03 acceptance.

## Stage 01 execution boundaries
- Build the responsive app shell, modular monolith foundation, local-first persistence, typed contracts, guest/local mode, test/build tooling, and CI.
- Establish vendor-neutral auth contracts and locally testable foundations. Google Sign-In may be prepared but must remain inactive until the Owner completes OAuth app registration and supplies configuration.
- Do not block local-first work on OAuth, production email delivery, hosting, or other external services.
- Do not send workspace content to cloud persistence/sync/AI/provider before E2EE and the applicable security gate.
- Do not implement E2EE cryptography before Stage 03.
- No paid services, billing, OAuth/app registration, deployment, PR/merge, or changes to `main`.

## Deferred actions (not Stage 01 blockers)
- Independent security reviewer: identify a credible no-cost route; must be engaged before Stage 03 security acceptance. Any paid review requires separate Owner authorization.
- OAuth app registration: Owner action when Google Sign-In or Stage 06 provider integration is ready to be activated. Do not register apps as part of Stage 01.
- Product hosting/operational budget: evaluate before a stage actually requires remote deployment or live cloud tests; no automatic billing.
- Minimal Fastify token broker: technical architecture choice for Google/Nextcloud provider integrations, to be implemented only when needed for Stage 06; no Owner decision is needed to choose the architecture baseline.
- Built-in AI activation: defer to AI Workspace/launch configuration; OFF is the safe default until configured.
- Branch protection: configure after Stage 01 CI exists and required checks have been verified; do not block local implementation on this administrative step.

## Required evidence for Stage 01
Return actual commands/results, build/lint/typecheck/test/CI evidence, changed-file list, branch/HEAD, Not Run items, risks, and how auth/local-persistence/redaction were tested. Distinguish local/test adapters from live integrations. Do not ask Owner to repeat context already recorded in project documents.
