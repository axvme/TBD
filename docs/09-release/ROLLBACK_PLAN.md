# Rollback Plan

## Triggers
Halt/rollback for plaintext leakage, key exposure, unauthorized access, silent overwrite/data loss, corrupt migration, widespread sync/provider failure, or critical availability regression.

## Procedure
1. Stop rollout and disable affected feature safely without destroying user data.
2. Preserve local unsynced changes and pending operations.
3. Capture sanitized evidence/timeline.
4. Determine schema/data compatibility of previous artifact.
5. Restore previous artifact or use approved forward fix.
6. Roll back schema only if tested and safe; otherwise forward repair.
7. Verify auth, E2EE decryption, sync queue, collaboration permissions, provider access, export, backup.
8. Communicate accurate scope and safe user actions.
9. Keep incident open until root cause, security impact, and data integrity are verified.
10. Document remediation and retest.

Never discard newer encrypted operations, reset key state, or overwrite user data. Rollback is not permission to decrypt/inspect/delete user content.