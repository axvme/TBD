# Security Test Plan

## Threat scope
Protect content, keys, sessions, BYOK secrets, collaboration permission, provider tokens, and unsynced local work. Assume hostile users/collaborators, compromised sessions, untrusted files/prompts, network interception, provider outage, and operational mistakes.

## E2EE
Inspect database, object storage, logs, telemetry, backups, and provider payloads for plaintext. Verify server cannot decrypt content or unwrap keys. Test wrong key, tampering, replay, device enrollment/revoke, recovery, rotation, and lost recovery material. Inventory/minimize metadata; check titles, filenames, snippets, indexes, error reports, and analytics.

## Collaboration
Test invitation identity binding, Viewer immutability, Editor scope, IDOR, role escalation, expired invitations, revoked sessions, member removal, key rotation, and historical version access. Confirm only encrypted key envelopes are server-held. Explain downloaded/decrypted copies cannot be remotely erased.

## Sync/storage
Test unauthorized sync, duplicate/replayed operations, stale base versions, concurrent writes, partial failures, retry, offline queue, OAuth scope minimization, token storage/expiry/revocation, provider rate limits, and malicious metadata. Confirm no last-write-wins silent loss.

## AI/secrets
Denied consent must prevent plaintext transfer. Consent must be scoped to resource/request/provider. Inspect prompt logs, telemetry, retry queues, fallback, and analytics for plaintext/secrets. Verify BYOK is unreadable by Owner/Admin/collaborators. Paid fallback disabled absent explicit authorization.

## Application and stop conditions
Test XSS, CSRF, injection, SSRF, path traversal, malicious uploads, dependency risk, sandbox escape, permission bypass, session fixation, rate limits, and secret leakage. Any plaintext leakage, key exposure, unauthorized access, E2EE bypass, or silent data loss is Blocker/Critical and stops release.