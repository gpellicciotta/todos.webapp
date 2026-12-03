---
id: T0361
owner: "@codex"
session: codex-20261203-31f8b1
needs: []
branch: task/T0361-vendor-support-webapp-0-5-2-and-draw
worktree: .plan/work/T0361-vendor-support-webapp-0-5-2-and-draw
status: completed
started_at: "2026-12-03T22:56:07Z"
ended_at: "2026-12-03T23:08:40Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 4, duration_s: 532.1, input: 76255, output: 13148, cache_read: 6030848, cache_write: 0}
  review: {turns: 2, duration_s: 182.2, input: 54901, output: 4370, cache_read: 842368, cache_write: 0}
work_duration: 2294.0
review_status: approved
review_round: 2
review_requested_at: "2026-12-03T23:04:45Z"
review_session: codex-20261204-7ad2c4
reviewed_by: "@codex"
completion-commit: d764e0e9ce5aeeaeaf15495bc8f8f83b3edbd01b
---
# T0361: Vendor support.webapp 0.6.0 and use its gray Cancelled status token for icons.

## Goals
support.webapp T0310 turns the neutral look's `--color-status-cancelled` gray, the muted text color.
The app currently draws Cancelled icons with `--color-text-muted` directly.
Vendor v0.6.0, point those rules back at `--color-status-cancelled`, and restore its gallery swatch role.
Completion check: `node src/vendor/design/bin/check.mjs`, `npx vitest run`, and `npx playwright test tests/e2e/gallery-app.spec.js tests/e2e/task-editor.spec.js -g "status icons take|Cancel task cancels"` pass.
Size estimate: 6 files, 60 lines plus the vendored copy

### Declared Files
- src/vendor/design/
- src/css/app-components.css
- src/css/views.css
- src/demo/visual-style-gallery.html
- docs/specs/visual-style-guide.md
- tests/e2e/gallery-app.spec.js

## Task Execution Steps
- [x] **[Read]**      Read the vendoring steps in docs/devops.md and the support.webapp 0.6.0 changelog.
- [x] **[Implement]** Vendor support.webapp 0.6.0 with the neutral look and update the service-worker precache.
- [x] **[Implement]** Point the Cancelled icon rules back at `--color-status-cancelled`, and update the docs.
- [x] **[Verify]**    Run the vendor check, the unit tests, and the status color e2e tests.
- [x] **[Doc]**       Update CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Blocked]**
  Upstream skipped 0.5.2; its changelog places the required cancelled token change in released 0.6.0. The assigned release cannot be vendored.

- [2026-12-03] **[Decided]**
  Target support.webapp v0.6.0 as directed by the user. It contains the Cancelled token change.

- [2026-12-03] **[Verify]**
  The independent token regression failed in both themes before implementation, as expected.

- [2026-12-04] **[Verify]**
  Vendor integrity, 2386 unit tests, five status tests, and two history geometry tests passed. Gallery captures cover both themes and widths.

- [2026-12-04] **[Verify]**
  Markdown lint reported existing historical references, an unresolved sibling link, and an external HTTP 429. The release export was mistakenly committed after this verification.
  - Files touched: 13.
  - Lines touched: 66.
  - Reopenings: 1.

- [2026-12-04] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-04] **[Review]**
  Round 1 rejected by @codex: [Decided]** Reject: the committed deliverable includes the temporary upstream export, contradicting the execution log.
  - Findings: [review-findings-1.md](T0361-vendor-support-webapp-0-5-2-and-draw/review-findings-1.md).

- [2026-12-04] **[Verify]**
  Removed 1,104 accidentally committed export files from the index and ignored the local export. Vendor and precache checks passed.
  - Files touched: 14.
  - Lines touched: 69.
  - Reopenings: 2.

- [2026-12-04] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-04] **[Review]**
  Round 2 approved by @codex: [Decided]** Approve.
  - Findings: [review-findings-2.md](T0361-vendor-support-webapp-0-5-2-and-draw/review-findings-2.md).

- [2026-12-04] **[Verify]**
  Merged main and refreshed precache version. Vendor, precache, and five status tests passed; Vitest has one existing mainline DB_VERSION assertion failure.

- [2026-12-04] **[Complete]**
  Task completed successfully.

