# Next Task

## Immediate action
Run Stage 00 using the prepared prompt:
`docs/05-development/stages/STAGE_00_FOUNDATION_AND_DECISIONS.md`.

Owner operates Freebuff by pasting the prompt into the coding agent on the authorized working branch. The Stage 00 prompt itself is the execution instruction for this validation/planning stage. No separate document or routine technical decision approval is required.

## Stage 00 scope
Validation and planning only. Do not implement application source, change dependencies/runtime configuration/schema/user data, commit, push, create PR, merge, deploy, register OAuth apps, or use paid services.

## Required evidence and deliverables
1. Actual repository/branch/HEAD/working-tree and source/package/test/CI inventory.
2. Freebuff capability and free-tier constraint report; mark unknowns explicitly.
3. MVP dependency graph, blockers, and risk register.
4. Draft ADRs for E2EE/key lifecycle, identity/device recovery, sync/conflicts, provider adapters/metadata, and AI plaintext boundary.
5. Development AI/development infrastructure Rp0 feasibility analysis, separate from Product AI and product operational costs.
6. Provider capability matrix for Google Drive, OneDrive, Dropbox, and Nextcloud, including both storage modes.
7. Recommended implementation sequence and Stage 01 acceptance gates.
8. Updated canonical checkpoints and handoff.

## Candidate implementation sequence
Stage 01 platform/local-first foundation → Stage 02 Notepad and Code Editor core → Stage 03 E2EE/key lifecycle and independent review → Stage 04 encrypted cross-device sync → Stage 05 Basic Collaboration → Stage 06 four providers/two storage modes → Stage 07 AI Workspace/consent → Stage 08 Basic Admin Dashboard and integrated QA/release readiness.

Stage 00 may refine this order with evidence. Do not skip security/dependency gates or reduce mandatory MVP scope.

## After Stage 00
Return the full report, exact changed-file list, repository branch/HEAD, commands and test outcomes, Not Run items, risks, and unresolved Owner-level decisions. The assistant will review the evidence, correct gaps, update the documentation, and prepare the next stage prompt. Do not ask the Owner to repeat context already recorded here.
