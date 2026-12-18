# Acceptance Criteria

Status for each item: Pass / Fail / Blocked / Not Verified. Pass requires evidence, build/commit, environment, test method, and reviewer.

## E2EE
- All Notepad content, code contents, workspace documents/files/attachments, saved AI Workspace data, and collaboration content are client-encrypted before cloud storage/sync.
- Server/provider inspection finds no plaintext content or plaintext content keys.
- Device enrollment, key wrapping, recovery, rotation, revocation, history, backup/restore, and multi-device are tested.
- Metadata inventory is documented/minimized.
- AI plaintext transfer requires scoped disclosure and explicit user authorization.

## Sync
- Same-account cross-device online sync works.
- Offline edits persist locally and queue.
- Retry is idempotent; status follows real acknowledgements.
- Conflicts are explicit; no silent overwrite/data loss.

## Basic Collaboration
- Share/invite, Viewer/Editor, permission enforcement, member management, sync, and revoke work.
- Content and key material remain E2EE.
- Revocation rotates keys for future content.
- UI explains prior downloaded/decrypted copies cannot be remotely erased.

## External Cloud Storage
- Google Drive, OneDrive, Dropbox, Nextcloud pass independent live tests.
- Encrypted Workspace Storage encrypts client-side before upload.
- General External File Access discloses ordinary files may be plaintext at provider.
- OAuth scopes, API limits, unsupported operations, sync/conflict behavior, and provider responsibility documented.
- Failed operations preserve local changes and never falsely report success.

## Other
Notepad and Code Editor work without AI; Built-in AI/BYOK separated; BYOK keys private from Owner/Admin and collaborators; no unapproved paid fallback/subscription/ads/credits/paywall; responsive accessibility and release gates pass.