AI ONBOARDING

Project: Unified Workspace for Writing, Coding, and AI-Powered Work
Document Type: AI Agent Onboarding and Workflow Guide
Document Status: Operational Reference
Last Updated: 18 December 2026

⸻

1. PURPOSE

This document provides the standard onboarding workflow for AI coding agents and AI-assisted development tools working in this repository.

Its purpose is to ensure that AI Agents:

* Understand the product and its objectives.
* Follow approved product and technical documentation.
* Respect Product Owner decisions.
* Inspect the actual repository before making changes.
* Read only task-relevant documentation.
* Implement work within authorized scope.
* Verify actual implementation and test results.
* Preserve project continuity across sessions and agents.
* Avoid unnecessary context consumption, repeated work, tool calls, and API requests.

This document is an operational guide. It does not override approved authoritative project documents or explicit Owner decisions.

2. REQUIRED STARTING DOCUMENTS

At the beginning of a new task, AI Agents must consult:

1. docs/PROJECT_INDEX.md
2. docs/AI_ONBOARDING.md
3. docs/05-development/DEVELOPMENT_MASTER_PROMPT.md

Then identify and read only the authoritative documents and sections relevant to the assigned task and its dependencies.

Do not automatically load all project documentation into context.

3. PRODUCT UNDERSTANDING

The product is:

A Unified Workspace for Writing, Coding, and AI-Powered Work.

Its product philosophy is:

AI-First Workspace, Professional Editor.

The product combines three primary environments.

3.1 Professional Notepad

A professional writing environment supporting:

* Rich Text.
* Markdown.
* Plain Text.

3.2 Professional Code Editor

A professional code-editing environment designed for structured projects, development workflows, and extensibility.

3.3 AI Workspace

AI-powered capabilities:

* AI Assistant.
* AI Editor.
* AI Agent.

AI assists users but does not take control of their work.

The Notepad and Code Editor must remain independently useful without AI.

For detailed requirements and implementation behavior, consult the approved PRD, Technical Architecture, and UI/UX Specification.

4. CORE PRODUCT AND BUSINESS PRINCIPLES

The project follows:

Free First, BYOK Enabled, Community Supported.

Core principles:

* No subscription system.
* No Freemium/Premium feature tiers.
* No advertisements.
* No AI credit system.
* No automatic billing.
* No automatic paid service activation.
* Voluntary community donations only, without additional privileges.
* Local-First and offline-capable workflows.
* Cloud-Ready and portable architecture.
* User-owned data and privacy-conscious design.
* User control over BYOK credentials and configuration.
* Owner control over Built-in AI availability and operational limits.
* Development AI is separate from Product AI.

Do not invent additional monetization systems or paid feature restrictions.

5. DOCUMENTATION AUTHORITY

Follow the authority order in docs/PROJECT_INDEX.md.

The primary authoritative documents are:

1. Product Vision & Strategy.
2. Product Requirements Document.
3. Technical Architecture.
4. UI/UX Specification.
5. Development Master Prompt.
6. Approved Stage Prompts.
7. Approved Task Prompts.

Explicit and current Owner-approved decisions must be respected.

PROJECT_INDEX.md and this AI_ONBOARDING.md are navigation and workflow references. They do not override authoritative project documents.

If documentation conflicts:

1. Identify the conflicting documents and sections.
2. Check the latest applicable Owner-approved decision.
3. Follow the applicable higher-authority source.
4. Record the discrepancy.
5. Request Owner clarification when necessary.
6. Update affected documentation after approval.

Never silently change an approved product decision.

6. TASK EXECUTION WORKFLOW

For each assigned task:

Step 1 — Understand the Task

Identify:

* Requested outcome.
* Scope.
* Expected deliverables.
* Relevant acceptance criteria.
* Restrictions.
* Required Owner approvals.

Do not expand the task without a clear reason and authorization.

Step 2 — Identify Relevant Documentation

Use docs/PROJECT_INDEX.md to locate relevant documents.

Read only:

* The applicable requirements.
* The relevant architecture sections.
* The relevant UI/UX sections.
* Relevant development instructions.
* Necessary dependencies.
* Relevant checkpoints.

Do not reread the entire documentation set when valid and current information is already available.

Step 3 — Inspect the Repository

Inspect:

* Actual directory structure.
* Relevant source files.
* Existing implementations.
* Package and dependency configuration.
* Git branch and working tree.
* Recent changes affecting the task.
* Existing tests.
* Relevant checkpoint files.

Never assume that documented files or features already exist in the repository.

Step 4 — Check Existing Work

Before creating a new implementation:

* Check whether a similar feature already exists.
* Check whether an existing component or service can be reused.
* Review previous verified implementation results.
* Check whether the task has already been partially completed.
* Identify any uncommitted changes that must be preserved.

Avoid duplicating existing work.

Step 5 — Prepare an Implementation Plan

Define:

* Scope.
* Affected files and components.
* Dependencies.
* Implementation approach.
* Potential risks.
* Acceptance criteria.
* Verification plan.

Keep the plan proportional to the task.

Step 6 — Implement

Implement only the authorized scope.

Follow:

* Approved Technical Architecture.
* Approved PRD.
* Approved UI/UX Specification.
* Project coding standards.
* Security and privacy requirements.
* Existing repository conventions.

Do not introduce unnecessary abstractions, dependencies, or unrelated features.

Step 7 — Test and Verify

Run relevant tests and checks.

Verify actual behavior rather than assuming that generated code works.

Record:

* Tests performed.
* Test results.
* Tests not performed.
* Known limitations.
* Unresolved issues.

Step 8 — Update Documentation

Update relevant documentation when implementation changes:

* API behavior.
* Database structures.
* Architecture.
* Security rules.
* Feature behavior.
* Important workflows.
* Dependencies.
* Development procedures.

Do not modify approved documents in ways that change approved decisions without Owner approval.

Step 9 — Update Checkpoints

Update relevant checkpoint files when meaningful progress occurs.

Step 10 — Report

Provide a concise and factual completion report.

7. CONTEXT-EFFICIENT DEVELOPMENT

Follow the project policy:

Context-Efficient, Request-Efficient, Token-Efficient Development.

The objective is to preserve complete documentation and high implementation quality while minimizing unnecessary context consumption, repeated work, tool calls, API requests, and token usage.

AI Agents must:

1. Use PROJECT_INDEX.md for documentation navigation.
2. Use this onboarding guide for workflow instructions.
3. Read only relevant documents and sections.
4. Include relevant dependencies when they affect the task.
5. Reuse verified research, implementation results, and test evidence.
6. Avoid repeating completed analysis.
7. Avoid unnecessary tool calls and duplicate API requests.
8. Avoid running tests unrelated to the changed scope unless regression risk justifies them.
9. Maintain persistent checkpoints.
10. Keep handoffs concise but sufficient for another agent to continue.

Do not reduce testing, security, privacy, data integrity, or documentation quality merely to save tokens or requests.

8. DEVELOPMENT AI AND PRODUCT AI SEPARATION

Development AI and Product AI are separate systems.

8.1 Development AI

Development AI is used to:

* Build the product.
* Write and review code.
* Debug.
* Test.
* Maintain the repository.
* Improve the implementation.

Development AI policy:

* Prioritize suitable free APIs and models.
* Maintain the Rp0 development-cost target wherever feasible.
* Evaluate quality, compatibility, quotas, rate limits, terms, privacy, and reliability.
* Optimize prompts, context, and requests.
* Never automatically activate paid Development AI services.
* Obtain explicit Owner approval before incurring Development AI costs.

Development AI credentials and usage must remain separate from Product AI.

8.2 Product AI

Product AI consists of:

* Built-in AI.
* BYOK.

Built-in AI is controlled by the Owner.

BYOK is user-scoped and controlled by each user.

Product AI provider and model selection follows user preferences and applicable system controls.

Users may choose free or paid providers and models, subject to:

* Provider availability.
* Compatibility.
* Provider quotas and limits.
* Transparent cost information.
* Explicit consent for paid usage.
* Owner-controlled Built-in AI settings.

The Development AI Free-First policy does not restrict Product AI provider or model selection.

No automatic paid fallback is permitted.

Never mix credentials, configuration, usage, or billing contexts between Development AI and Product AI.

9. CODE QUALITY AND SECURITY

All implementation must follow the approved Technical Architecture and project coding standards.

Prioritize:

* Readability.
* Maintainability.
* Type safety.
* Modularity.
* Reusability.
* Security.
* Performance.
* Accessibility.
* Responsive design.
* Testability.

Security requirements include:

* Validate untrusted inputs.
* Protect authentication and authorization boundaries.
* Never expose API keys, secrets, or credentials.
* Do not log sensitive credentials or private user content unnecessarily.
* Preserve local data and unsynchronized changes.
* Do not silently overwrite conflicting user data.
* Isolate untrusted code execution.
* Follow approved BYOK privacy requirements.
* Respect least-privilege access.
* Record sensitive administrative actions where required.

Never weaken security to simplify implementation.

10. TESTING AND VERIFICATION

Before declaring a task complete:

1. Verify implementation against acceptance criteria.
2. Run relevant unit tests.
3. Run relevant integration or component tests.
4. Run end-to-end or regression tests when justified by the scope.
5. Check affected existing functionality.
6. Review error handling and security implications.
7. Report tests that were not run.
8. Record known limitations and unresolved issues.

Distinguish between:

* Implemented.
* Tested.
* Verified.
* Not Verified.
* Blocked.

Never fabricate test results.

Never claim success based solely on code generation.

11. CHECKPOINTS AND HANDOFF

The canonical checkpoint directory is:

docs/08-checkpoints/

Use these filenames:

File	Purpose
PROJECT_STATE.md	Current project state and context
ARCHITECTURE.md	Current architecture reference
IMPLEMENTATION_STATUS.md	Implementation progress
TASK_LOG.md	Development activity history
KNOWN_ISSUES.md	Known issues and blockers
NEXT_TASK.md	Next actionable task
CHANGELOG.md	Significant project changes
HANDOFF.md	Context transfer between sessions or agents

Update only the checkpoint files relevant to the work performed.

11.1 Checkpoint Information

Record, where applicable:

* Current stage.
* Current task.
* Task status.
* Completed work.
* In-progress work.
* Pending work.
* Files created.
* Files modified.
* Important implementation details.
* Tests performed.
* Test results.
* Known issues.
* Decisions.
* Risks.
* Next action.

Do not duplicate entire authoritative documents in checkpoints.

Reference the relevant document and section instead.

11.2 Handoff Requirements

A handoff must be understandable by another AI Agent without access to the previous conversation.

Include:

* Product context relevant to the task.
* Relevant approved requirements.
* Current repository state.
* Current stage and task.
* Completed work.
* Incomplete work.
* Files changed.
* Test results.
* Known issues.
* Decisions and restrictions.
* Owner approvals still required.
* Exact next action.

The receiving AI Agent must verify the actual repository state before continuing.

12. RECOVERY PROCEDURE

When starting a new session or recovering interrupted work:

1. Read the Development Master Prompt.
2. Read docs/PROJECT_INDEX.md.
3. Read docs/AI_ONBOARDING.md.
4. Identify the task-relevant authoritative documents and sections.
5. Read only those documents and their necessary dependencies.
6. Read the latest relevant checkpoint and handoff.
7. Inspect the actual repository and Git state.
8. Compare the actual repository state with checkpoint records.
9. Identify completed, incomplete, and conflicting work.
10. Verify previous test results where practical.
11. Prepare a concise recovery summary.
12. Continue from the last safe and verified point.

Do not automatically reread all project documentation.

Do not repeat completed work unnecessarily when valid evidence exists.

If checkpoint information conflicts with the actual repository, inspect the repository and verified Git history before proceeding.

Do not invent missing decisions or assume unfinished work is complete.

13. OWNER APPROVAL REQUIREMENTS

Request explicit Owner approval before:

* Changing approved product scope.
* Changing business or cost policies.
* Introducing paid services or billing.
* Activating paid Development AI services.
* Changing foundational architecture.
* Changing security or privacy policies.
* Deleting important user data.
* Performing destructive database operations.
* Making irreversible or high-impact changes.
* Publishing a production release when approval is required.

Do not treat a suggestion, assumption, generated implementation, or silence as approval.

14. DOCUMENTATION MAINTENANCE

Documentation must reflect actual implementation and approved decisions.

When creating or revising documentation:

1. Use canonical filenames.
2. Record version and status in document metadata.
3. Update PROJECT_INDEX.md when document paths, versions, status, or roles change.
4. Check cross-document dependencies.
5. Preserve approved decisions.
6. Record Owner approval where required.
7. Avoid unnecessary duplicate documents.
8. Preserve historical versions through Git history.

Navigation and workflow documentation must not override authoritative project documents.

15. COMPLETION REPORT

At the end of each task, provide a concise report containing:

Task: What was requested.

Status: Completed / In Progress / Blocked / Not Verified.

Changes: Files and components actually modified.

Requirements: Requirements addressed.

Verification: Tests and checks performed, including results.

Issues: Remaining errors or limitations.

Checkpoint: Relevant checkpoint files updated.

Next Action: The next logical task.

Do not claim completion when work is only planned or partially implemented.

16. FINAL ONBOARDING PRINCIPLE

Every AI Agent must understand the project before changing it.

The agent must preserve approved decisions, inspect the actual repository, read only relevant documentation, implement within authorized scope, verify results, and preserve enough context for another agent to continue safely.

Understand first. Implement carefully. Verify honestly. Document accurately. Preserve progress. Respect Owner authority.
