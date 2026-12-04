---
id: T0364
owner: "@codex"
session: codex-20261204-7d15a1
needs: []
branch: task/T0364-add-the-show-ended-view-option-off-by
worktree: .plan/work/T0364-add-the-show-ended-view-option-off-by
status: completed
started_at: "2026-12-03T23:29:27Z"
ended_at: "2026-12-04T07:07:48Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 894.0, input: 193932, output: 19368, cache_read: 10480640, cache_write: 0}
review_status: approved
review_round: 1
review_requested_at: "2026-12-03T23:40:48Z"
work_duration: 227.8
reviewed_by: "@gpellicciotta"
completion-commit: 5bdbb1d93dae4eaf5ee30a21223fa900923868dc
---
# T0364: Add the Show ended view option, off by default, hiding ended recurring series

## Goals
Build the Show ended option as T0363 approved it, in All tasks and every list view.
`filterTasks` takes `showEnded`; unless it is true, ended recurring series stay hidden.
An ended series is recurring, with a closed current occurrence of status `completed` or `failed`.
The checkbox follows Show upcoming, persists only when on, and counts for Reset and the info line.
Completion check: `npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js` and `npx playwright test tests/e2e/all-tasks.spec.js tests/e2e/list.spec.js` pass.
Size estimate: 8 files, 260 lines

## Task Execution Steps
- [x] **[Read]**      Read the approved T0363 wireframe and rules, query.js, and view-controls.js.
- [x] **[Implement]** Author failing unit tests for the filter and checkbox, and an e2e scenario.
- [x] **[Verify]**    Run the tests and confirm they fail.
- [x] **[Implement]** Add the showEnded filter and the Show ended checkbox.
- [x] **[Verify]**    Run unit and e2e suites, lint, and the service-worker check.
- [x] **[Doc]**       Update ui-design.md, local-store.md, and CHANGELOG.md.
- [x] **[Visual]**    Screenshot View options and a view with an ended series at 390 and 1280 px.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-04] **[Verify]**
  Focused unit tests, browser suites, lint, and service-worker checks passed. The full fast suite has a pre-existing schema-version assertion failure.

- [2026-12-04] **[Visual]**
  Captured before and after options, and ended-series views, in light and dark at 390 and 1280 pixels.

- [2026-12-04] **[Verify]**
  Recorded outcomes.
  - Files touched: 10.
  - Lines touched: 128.
  - Reopenings: 0.

- [2026-12-04] **[Read]**
  Reviewed the approved wireframe, recurrence rules, queries, and view controls.

- [2026-12-04] **[Implement]**
  Added filter and checkbox tests, followed by the implementation and browser scenario.

- [2026-12-04] **[Doc]**
  Updated the view and storage specifications and changelog.

- [2026-12-04] **[Visual]**
  Compared [before](T0364-add-the-show-ended-view-option-off-by/before-light-390.png) and [after](T0364-add-the-show-ended-view-option-off-by/after-light-390.png); captured [ended](T0364-add-the-show-ended-view-option-off-by/ended-dark-1280.png).

- [2026-12-04] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-04] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-04] **[Review]**
  Review lowered from human to agent by @gpellicciotta: Initial UI review done; technical follow-up review can be done by agent.

- [2026-12-04] **[Verify]**
  Merged mainline changes; 177 unit tests, 106 browser tests, lint, and the service-worker check passed.

- [2026-12-04] **[Complete]**
  Task completed successfully.

