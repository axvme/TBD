# Release Checklist

## Before release
- [ ] Scope matches approved PRD/architecture.
- [ ] Build, lint, typecheck, unit, integration, E2E, security, compatibility tests recorded.
- [ ] E2EE/key lifecycle and device recovery tests pass.
- [ ] Cross-device sync, offline queue, idempotency, conflict tests pass.
- [ ] Basic Collaboration Viewer/Editor, invite, revoke, key rotation pass.
- [ ] Google Drive live integration passes.
- [ ] OneDrive live integration passes.
- [ ] Dropbox live integration passes.
- [ ] Nextcloud live integration passes.
- [ ] Both external storage modes tested separately.
- [ ] AI consent and BYOK isolation pass.
- [ ] Backup/restore and export verified.
- [ ] Accessibility/responsive checks complete.
- [ ] No blocker/critical issue; high risks mitigated with approval.
- [ ] Monitoring, incident response, support, rollback ready.
- [ ] Secrets absent from repo/artifacts; cost disclosed.
- [ ] Owner release/deployment approval recorded.

## During release
- [ ] Confirm environment, artifact, commit, backup, rollback.
- [ ] Deploy using approved procedure.
- [ ] Run smoke tests and monitor service health.

## After release
- [ ] Verify user-critical flows and backup schedule.
- [ ] Publish accurate release notes.
- [ ] Record tag/commit/evidence; update changelog/checkpoints.