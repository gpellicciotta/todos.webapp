---
id: T0363
owner: "@codex"
session: codex-20261203-dff5ec
needs: []
branch: task/T0363-wireframe-and-specify-the-show-ended-view-option
worktree: .plan/work/T0363-wireframe-and-specify-the-show-ended-view-option
status: completed
started_at: "2026-12-03T22:45:22Z"
ended_at: "2026-12-03T23:03:35Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 404.6, input: 69228, output: 12240, cache_read: 4613120, cache_write: 0}
review_status: approved
review_round: 1
review_requested_at: "2026-12-03T22:52:15Z"
work_duration: 414.3
reviewed_by: "@gpellicciotta"
completion-commit: 05c2eb7254649ad0a4c6661fe21c7e00570273c5
---
# T0363: Wireframe and specify the Show ended view option and hiding lists without open tasks

## Goals
Wireframe and specify three options for the user to judge; implement nothing in the app.
Show ended: a View options checkbox after Show upcoming, off by default, in All tasks and list views.
Hide lists without open tasks: an All tasks option while grouped by List, leaving out list groups without open tasks.
The same rule as a Settings switch for the sidebar; the current list and the Lists screen always show every list.
Add the requirements to docs/requirements.md and the rules to docs/specs/ui-design.md; T0364 to T0366 build them.
Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
Size estimate: 5 files, 200 lines

## Task Execution Steps
- [x] **[Read]**      Read View options, Grouping, Sidebar, and Settings in ui-design.md and the wireframe page.
- [x] **[Implement]** Author failing wireframe unit and e2e tests for the three new controls.
- [x] **[Verify]**    Run the tests and confirm they fail.
- [x] **[Implement]** Draw the controls in the View options and Settings wireframes, with ended and hidden examples.
- [x] **[Doc]**       Add requirements, ui-design.md rules, and a CHANGELOG.md entry.
- [x] **[Verify]**    Run the wireframe unit and e2e tests and lint.
- [x] **[Visual]**    Screenshot the changed wireframes at 390 and 1280 px in light and dark.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Decided]**
  The user chose Show ended off by default, and hiding lists without open tasks in both All tasks groups and the sidebar.

- [2026-12-03] **[Decided]**
  The user chose account sync for the sidebar switch, and a muted hidden-lists count line in the sidebar.

- [2026-12-03] **[Read]**
  Read the task specification, view options, grouping, sidebar, settings, and wireframe.

- [2026-12-03] **[Implement]**
  Added wireframe coverage and states for visibility choices; failing tests preceded the changes.

- [2026-12-03] **[Doc]**
  Specified visibility, persistence, syncing, and exceptions; updated the changelog.

- [2026-12-03] **[Verify]**
  Unit and browser tests passed; ESLint passed. Markdown lint reported seven pre-existing link and reference issues.

- [2026-12-03] **[Visual]**
  Captured before and after wireframes in both themes at 390 and 1280 pixels; review page holds the comparison.
  - Before: [view options](T0363-wireframe-and-specify-the-show-ended-view-option/before-view-options-1280-light.png).
  - After: [view options](T0363-wireframe-and-specify-the-show-ended-view-option/after-view-options-1280-light.png).
  - [Review page](T0363-wireframe-and-specify-the-show-ended-view-option/review.html).

- [2026-12-03] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-03] **[Review]**
  Round 1 approved by @gpellicciotta: - F1: Show ended and list groups — Accept - F2: Sidebar visibility — Accept.

- [2026-12-04] **[Complete]**
  Task completed successfully.

