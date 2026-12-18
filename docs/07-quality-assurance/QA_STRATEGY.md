# QA Strategy

## Objectives
Buktikan kesesuaian implementasi dengan PRD, Technical Architecture, UI/UX, security requirements, dan acceptance criteria. Dokumentasi bukan bukti implementasi.

## Mandatory MVP domains
Notepad modes; Code Editor; auth/session/device; E2EE/key lifecycle; local-first/offline/crash recovery; cross-device sync/conflicts; Basic Collaboration; four external providers and two storage modes; AI consent/BYOK; Admin controls; accessibility/responsive/performance; backup/restore/export/release.

## Test levels
Unit, component, integration, end-to-end, security, compatibility, performance, recovery, and provider-specific live integration tests. Mocks alone do not prove provider integration.

## Severity
Blocker/Critical: plaintext leakage, key compromise, unauthorized access, unrecoverable loss, silent overwrite, auth bypass. Release blocked.
High: core MVP unavailable or integrity materially affected; release blocked absent approved mitigation.
Medium: degraded flow with safe workaround.
Low: cosmetic/minor usability.

## Evidence
Record requirement/test ID, build/commit, environment, preconditions, steps, expected/actual, status, sanitized evidence, severity, defect, and reviewer. Never store plaintext user content or secrets in logs/artifacts.

## Exit
All mandatory acceptance/security gates pass, no blocker/critical defects remain, high risks have approved mitigation, and backup/restore plus rollback are verified.