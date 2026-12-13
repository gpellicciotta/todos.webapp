---
id: T0431
owner: "@claude"
session: claude-20261211-a2bf83
needs: []
branch: task/T0431-show-views-only-once-their-first-data-is
worktree: .plan/work/T0431-show-views-only-once-their-first-data-is
status: completed
started_at: "2026-12-10T23:25:56Z"
ended_at: "2026-12-11T01:06:47Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 1145.5, input: 82, output: 63113, cache_read: 8009788, cache_write: 250126}
review_status: approved
review_round: 1
review_requested_at: "2026-12-10T23:45:12Z"
work_duration: 1157.4
size_status: approved
size_approved: 23 files, 781 lines
size_approved_by: "@gpellicciotta"
size_approved_at: "2026-12-11T00:13:15Z"
reviewed_by: "@gpellicciotta"
completion-commit: 87f85af1acf6b92a462776384a91546f74c70223
---
# T0431: Show views only once their first data is ready, without premature empty states

## Goals
Apply the editor rule of T0430 to the views of the main column.
Show a view only once its first data is ready, so it never shows an empty state, note, or toolbar that the data then replaces.
Show the loading indicator of T0430 when that takes longer than 300 ms.

Help keeps its specified per-card loading states.

## Task Execution Steps
- [x] **[Implement]** Author the failing unit and end-to-end tests of the technical specification.
- [x] **[Verify]**    Run the new tests and record that they fail.
- [x] **[Implement]** Reveal each view only once ready, with a delayed loading indicator and bounded server reads.
- [x] **[Verify]**    Run the affected tests, the integration scenario, and a slow-server browser check.
- [x] **[Doc]**       Update ui-design.md and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-10] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-10] **[Review]**
  Review raised from agent to human.

- [2026-12-10] **[Doc]**
  Added a loading indicator after 300 ms to the specification and required human review.

- [2026-12-11] **[Decided]**
  An Inbox unanswered after 5 seconds reveals with the package loading status, never the empty state.

- [2026-12-11] **[Decided]**
  A waiting view also hides its add bar and actions button; start-up waits at most 300 ms for it.

- [2026-12-11] **[Implement]**
  Added undeclared files, needed for the shared spinner, non-blocking navigation, Settings, and Sync log readiness.
  - dom.js, editor-panel.js, router.js, settings.js, sync-log.js, app-chrome.css, service-worker.js.
  - router, settings, and sync log view unit tests.

- [2026-12-11] **[Implement]**
  Size note: 22 counted files and 755 lines, above the 18-file large line; human size approval needed.
  - Tests and one-line wiring account for most undeclared files.

- [2026-12-11] **[Verify]**
  Unit, end-to-end, lint, and worker checks pass; screenshots are linked in [validation-proof.md](T0431-show-views-only-once-their-first-data-is/validation-proof.md).
  - Files touched: 22.
  - Lines touched: 755.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Size]**
  Size approved by @gpellicciotta for 23 files, 781 lines.

- [2026-12-11] **[Verify]**
  Merged main with T0421; the per-task Stats screen now holds its view until drawn. Unit tests, lint, and 581 browser tests passed.

- [2026-12-11] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-11] **[Complete]**
  Task completed successfully.

