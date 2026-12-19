# Known Issues

Remove an issue only after verifying its fix; preserve history in TASK_LOG/CHANGELOG.

## Issue template
### ID — Title
- Severity: Blocker / Critical / High / Medium / Low
- Status: Open / Investigating / Fix In Progress / Fixed / Verified
- Affected areas and impact:
- Reproduction/evidence:
- Workaround:
- Owner and retest:

Do not assume documented features are implemented. E2EE, key lifecycle, sync, collaboration, and every provider require implementation and test evidence.

## Stage 02 limitations (documented, not blocking local acceptance review)

### KI-02-01 — Active tab restore after an immediate reload
- Severity: Low
- Status: Open
- Affected areas and impact: Switching tabs updates preferences asynchronously in IndexedDB. A reload within a few hundred milliseconds after switching may restore the previously active tab; saved document content is not affected.
- Reproduction/evidence: E2E waits for preference flush before reloading; RTL and manual checks otherwise restore the active tab.
- Workaround: Wait briefly before reloading immediately after a tab switch.
- Owner and retest: Assistant review; retest if tab preference persistence is made synchronous or flushed on unload.

### KI-02-02 — PDF export uses the browser print dialog
- Severity: Low (scope limitation)
- Status: Open — documented limitation
- Affected areas and impact: There is no direct PDF file generator. "Cetak / Simpan sebagai PDF" opens a script-free print document; blocked popups are reported as an error.
- Workaround: Allow popups for the app or export HTML and print to PDF from the browser.
- Owner and retest: Assistant review; direct PDF generation is not in Stage 02 scope.

### KI-02-03 — Editor preferences are per device, not per account scope
- Severity: Low
- Status: Open (inherited Stage 01 preference storage design)
- Affected areas and impact: Preferences (theme, editor settings, open tabs) use the shared `"app"` record rather than `guest` vs `account:<id>` scoping.
- Workaround: None required for single-user local usage; revisit when account sync/preferences scoping is designed in a later stage.
- Owner and retest: Assistant review.

### KI-02-04 — Stage 02 not committed or run in GitHub Actions CI
- Severity: Process / Not Verified
- Status: Open
- Affected areas and impact: Stage 02 changes exist only in the Freebuff workspace; no remote CI evidence exists yet. Local lint/typecheck/tests/build/E2E pass.
- Workaround: None; requires separate authorization to commit/push and then CI verification.
- Owner and retest: Assistant/Owner authorization, then verify CI.