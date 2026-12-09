---
id: T0413
owner: "@claude"
session: claude-20261208-c6a6ac
needs: []
branch: task/T0413-design-a-calendar-day-grouping-of-the-task
worktree: .plan/work/T0413-design-a-calendar-day-grouping-of-the-task
status: completed
started_at: "2026-12-08T16:07:54Z"
ended_at: "2026-12-08T17:07:37Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 534.8, input: 114, output: 47295, cache_read: 6540519, cache_write: 140121}
review_status: approved
review_round: 1
review_requested_at: "2026-12-08T16:17:01Z"
work_duration: 548.6
reviewed_by: "@gpellicciotta"
completion-commit: b50d4e78b83377e26ab0e81f321459327b59cc87
---
# T0413: Design a Calendar day grouping of the task and list views as wireframes, spec text, and requirement

## Goals
Design a Calendar day option of Group by as wireframes, spec text, and a requirement, so a human can review it before any build task exists.
Tasks form one group per calendar day in date order, with tasks due on no day last; Sort by stays available and orders tasks inside each day.
Draw the task view and the view options at 390 and 1280 px, and record the design in ui-design.md.
Follow the proposal and open points in technical-spec.md.
Completion check: `npx vitest run tests/unit/wireframes.test.js; npx playwright test tests/e2e/wireframes.spec.js`
Size estimate: 5 files, 260 lines

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md, the Grouping and View Options sections of ui-design.md, and the Layout and Alignment Rules.
- [x] **[Implement]** Author failing wireframe tests for the Calendar day states, header geometry at 390 and 1280 px, and the requirement.
- [x] **[Verify]**    Run the new tests and confirm they fail because the states and requirement are missing.
- [x] **[Implement]** Draw the Calendar day states in the All tasks and view options wireframes, with proposal-only CSS.
- [x] **[Visual]**    Screenshot every state in light and dark at 390 and 1280 px; check alignment and tooltips.
- [x] **[Doc]**       Add the requirement, update Grouping and View Options in ui-design.md, and add a CHANGELOG.md entry.
- [x] **[Verify]**    Run the wireframe unit and e2e tests and confirm they pass.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to human.

- [2026-12-08] **[Visual]**
  Screenshotted calendar-day states in light and dark at 390 and 1280 px; stored in shots/ of the companion directory.

- [2026-12-08] **[Doc]**
  Added VO-17, updated VO-9, VO-12, LV-11, ui-design.md Calendar day grouping section, and changelog.

- [2026-12-08] **[Verify]**
  Wireframe unit and e2e tests pass; proof recorded.
  - 55 e2e passed.
  - 16 unit passed.

- [2026-12-08] **[Read]**
  Read technical-spec.md, ui-design.md Grouping and View Options, and the wireframe page code.

- [2026-12-08] **[Implement]**
  Authored unit and e2e tests for states, geometry, and VO-17.

- [2026-12-08] **[Verify]**
  New tests failed as expected: 1 unit and 3 e2e failures.

- [2026-12-08] **[Implement]**
  Drew four All tasks states and one View options state with proposal-only CSS.

- [2026-12-08] **[Visual]**
  Before and after screenshots of the view options at 1280 and 390 px.
  - Before: [1280](T0413-design-a-calendar-day-grouping-of-the-task/before-view-options-1280.png), [390](T0413-design-a-calendar-day-grouping-of-the-task/before-view-options-390.png).
  - After: [1280](T0413-design-a-calendar-day-grouping-of-the-task/after-view-options-1280.png), [390](T0413-design-a-calendar-day-grouping-of-the-task/after-view-options-390.png).

- [2026-12-08] **[Verify]**
  Recorded task outcomes.
  - Files touched: 5.
  - Lines touched: 294.
  - Reopenings: 0.

- [2026-12-08] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-08] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-08] **[Complete]**
  Task completed successfully.

