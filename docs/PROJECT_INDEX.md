PROJECT INDEX

Project: Unified Workspace for Writing, Coding, and AI-Powered Work
Document: Project Documentation Index
Purpose: Central navigation, documentation authority, version tracking, and development reference.

⸻

1. PROJECT OVERVIEW

This repository contains the product vision, requirements, technical architecture, UI/UX specifications, development instructions, AI skills, quality assurance documentation, checkpoints, and release documentation for the project.

Product Positioning:

A Unified Workspace for Writing, Coding, and AI-Powered Work.

Product Philosophy:

AI-First Workspace, Professional Editor.

Business Philosophy:

Free First, BYOK Enabled, Community Supported.

The product combines three primary environments:

1. Professional Notepad.
2. Professional Code Editor.
3. AI Workspace: Assistant, Editor, and Agent.

AI assists users but does not take control of their work.

The Notepad and Code Editor must remain independently useful without AI.

⸻

2. DOCUMENTATION AUTHORITY

Use the following authority order when interpreting project documentation:

1. Explicit and current Product Owner decisions.
2. Approved Product Vision & Strategy.
3. Approved Product Requirements Document (PRD).
4. Approved Technical Architecture.
5. Approved UI/UX Specification.
6. Approved Development Master Prompt.
7. Approved Development Stage Prompts.
8. Approved Task Prompts.
9. Supporting operational documentation.

Explicit, current Owner-approved decisions that intentionally update earlier decisions must be respected and reflected in the affected documents.

PROJECT_INDEX.md and AI_ONBOARDING.md are navigation and workflow references. They do not override authoritative project documents or explicit Owner decisions.

If a conflict is found:

* Identify the conflicting documents and sections.
* Follow the applicable higher-authority approved decision.
* Do not silently change an approved requirement.
* Record the discrepancy.
* Request Owner clarification when necessary.
* Update affected documents after approval.

⸻

3. CORE PROJECT DOCUMENTATION

The following table identifies the canonical project documents.

Document	Canonical Path	Version	Status
Product Vision & Strategy	docs/01-product-vision/Product_Vision_Strategy.md	1.3	Approved
Product Requirements Document	docs/02-product-requirements/PRD_Final.md	1.2	Approved
Technical Architecture	docs/03-technical-architecture/Technical_Architecture_Final.md	1.2	Approved
UI/UX Specification	docs/04-ui-ux/UI_UX_Specification_Final.md	1.2	Approved
Development Master Prompt	docs/05-development/DEVELOPMENT_MASTER_PROMPT.md	1.1	Under Review

Version and status must reflect the actual document metadata and Owner approval.

Do not treat a document as approved merely because it exists in the repository or has been committed to Git.

⸻

4. SUPPORTING DOCUMENTATION

Document or Folder	Canonical Path	Purpose	Status
AI Skills Library	docs/06-ai-skills/	Reusable AI Agent skills and specialized instructions	To be developed
Quality Assurance	docs/07-quality-assurance/	Test plans, QA standards, and acceptance validation	To be developed
Checkpoints	docs/08-checkpoints/	Persistent project state, progress, issues, and handoffs	To be developed
Release Documentation	docs/09-release/	Release planning, deployment, and operational readiness	To be developed
AI Onboarding	docs/AI_ONBOARDING.md	AI Agent onboarding and development workflow	Operational reference
Project Index	docs/PROJECT_INDEX.md	Documentation navigation and authority index	Operational reference

Placeholder files in unfinished documentation folders do not mean that the corresponding documentation has been completed.

⸻

5. ROOT REPOSITORY DOCUMENTATION

File	Purpose
README.md	Main repository introduction and starting point
docs/PROJECT_INDEX.md	Documentation index, versions, status, authority, and navigation
docs/AI_ONBOARDING.md	AI Agent onboarding, workflow, and operational rules

AI Agents should use these files to understand the repository before beginning a task.

⸻

6. DOCUMENT RELATIONSHIPS AND TASK NAVIGATION

Use the following mapping to identify the primary documents relevant to a task.

Task or Activity	Primary Documents
Product vision and strategic direction	Product Vision & Strategy
Business philosophy and cost policy	Product Vision & Strategy, PRD
Product features and requirements	PRD
Acceptance criteria and product behavior	PRD
Technical implementation and architecture	Technical Architecture
Technology stack and system structure	Technical Architecture
Database, API, storage, and synchronization	Technical Architecture, PRD
Interface and interaction behavior	UI/UX Specification
Responsive and mobile experience	UI/UX Specification
Development workflow and coding standards	Development Master Prompt
Development stage planning	Development Stage Prompts
Specific implementation instructions	Task Prompts
AI Agent setup and onboarding	AI Onboarding, Project Index
AI coding and specialized workflows	AI Skills Library
Testing and quality validation	PRD, Technical Architecture, QA documentation
Error and blocker tracking	Checkpoint documentation
Session recovery and handoff	Checkpoint documentation, AI Onboarding
Deployment and release	Technical Architecture, Release documentation
Administrative requirements	PRD, Technical Architecture, UI/UX Specification

AI Agents must read the relevant documents and sections, including necessary dependencies, rather than automatically reading every document in full.

⸻

7. CANONICAL CHECKPOINT FILES

The canonical checkpoint directory is:

docs/08-checkpoints/

Use the following filenames consistently:

File	Purpose
PROJECT_STATE.md	Current project state, context, and important conditions
ARCHITECTURE.md	Current architecture reference and relevant architecture decisions
IMPLEMENTATION_STATUS.md	Implementation progress and completed components
TASK_LOG.md	Historical development activities and completed tasks
KNOWN_ISSUES.md	Known bugs, blockers, risks, and unresolved problems
NEXT_TASK.md	Immediate next task and its requirements
CHANGELOG.md	Record of significant project changes
HANDOFF.md	Context transfer between development sessions or AI Agents

These filenames are canonical and must be used by new development instructions and checkpoint documentation.

Checkpoint files should be updated when meaningful changes occur.

Do not duplicate entire authoritative documents in checkpoint files. Reference the relevant document and section instead.

⸻

8. DEVELOPMENT PRINCIPLES

All development activities must follow these principles:

1. Preserve approved Product Owner decisions.
2. Follow approved product requirements and technical architecture.
3. Maintain Local-First and offline-capable workflows.
4. Preserve user data and unsynchronized changes.
5. Avoid silent data overwrites.
6. Maintain portable and vendor-neutral architecture.
7. Keep Built-in AI, BYOK, and Development AI separate.
8. Protect user BYOK credentials.
9. Do not introduce automatic paid services, subscriptions, or billing.
10. Do not introduce paid Development AI services without explicit Owner approval.
11. Do not impose Development AI Free-First restrictions on Product AI provider selection.
12. Maintain security, privacy, and data integrity.
13. Preserve complete and accurate documentation.
14. Use context-efficient, request-efficient, and token-efficient development workflows.
15. Verify implementation and test results before declaring tasks complete.
16. Maintain persistent checkpoints and clear handoffs.

⸻

9. DEVELOPMENT AI AND PRODUCT AI SEPARATION

Development AI and Product AI are separate contexts.

Development AI:

* Used to build, test, maintain, and improve the product.
* Prioritizes suitable free APIs and models.
* Follows the Rp0 development-cost target.
* Requires explicit Owner approval before paid usage.
* Must not reuse Product AI credentials or usage contexts.

Product AI:

Consists of Built-in AI and BYOK.

* Built-in AI is controlled by the Owner.
* BYOK is configured and controlled by each user.
* Product AI provider and model selection follows user preferences and applicable system controls.
* Users may choose free or paid providers and models.
* Paid usage requires transparent cost information and explicit consent.
* No automatic paid fallback is permitted.

The Development AI Free-First policy does not restrict Product AI provider or model choices.

⸻

10. DOCUMENTATION MAINTENANCE RULES

Whenever an important document is created or revised:

1. Use its canonical filename.
2. Record its version and status inside the document.
3. Update this index if its path, version, status, or role changes.
4. Review relevant cross-document dependencies.
5. Preserve approved decisions.
6. Record Owner approval where required.
7. Do not create duplicate documents when an existing canonical document should be updated.
8. Preserve previous versions through Git history.
9. Mark replaced approved documents as Superseded where applicable.

Version numbers belong in document metadata and this index, not in canonical filenames.

⸻

11. CONTEXT-EFFICIENT DOCUMENTATION USAGE

The project preserves complete documentation while avoiding unnecessary context consumption.

AI Agents and developers must:

* Consult this index before selecting documentation.
* Use AI Onboarding to understand the development workflow.
* Read only relevant documents and sections.
* Include dependencies that materially affect the assigned task.
* Reuse verified prior findings and test results.
* Avoid redundant analysis, tool calls, and API requests.
* Maintain checkpoints and handoffs.
* Update documentation when implementation or approved decisions change.

Efficiency must never compromise product requirements, security, data integrity, testing, or implementation quality.

⸻

12. DOCUMENT STATUS AND VERSION CONTROL

The following statuses are used:

Status	Meaning
Draft	Still being prepared
Under Review	Awaiting Owner review
Approved	Explicitly approved by Owner
Superseded	Replaced by a newer approved version
Archived	Retained for historical reference

The Project Index must be updated after an approved document revision.

A Git commit does not automatically constitute Owner approval.

⸻

13. FINAL INDEX MAINTENANCE PRINCIPLE

This file is the central navigation reference for project documentation.

Its purpose is to help developers and AI Agents find the correct information efficiently, understand document authority, and avoid unnecessary reading or duplicated work.

It must remain synchronized with the actual repository.

It must never become an independent source of product requirements or override approved Owner decisions.

Last Updated: 18 December 2026
Document Status: Operational Reference
