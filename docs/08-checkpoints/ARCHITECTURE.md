# Architecture Checkpoint

Canonical reference: docs/03-technical-architecture/Technical_Architecture_Final.md

Approved direction: Modular Monolith; Service Abstraction/Adapter; Local-First; portable/vendor-neutral; client-side E2EE; minimum server metadata; encrypted sync payload/key envelopes; idempotent operations and explicit conflicts; per-resource collaboration keys; four external providers and two storage modes.

Do not assume a crypto algorithm/key lifecycle is approved until specified and reviewed. Verify each provider independently. Advanced simultaneous co-editing/presence/cursors is roadmap, not Basic Collaboration acceptance.

Record ADR, reason, dependencies, security impact, and evidence for every architecture change.