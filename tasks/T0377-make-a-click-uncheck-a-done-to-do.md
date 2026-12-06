---
id: T0377
owner: "@gemini"
session: antigravity-20261206-988e09
needs: []
branch: task/T0377-make-a-click-uncheck-a-done-to-do
worktree: .plan/work/T0377-make-a-click-uncheck-a-done-to-do
status: completed
started_at: "2026-12-06T15:54:15Z"
ended_at: "2026-12-06T16:29:49Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 1201.9, input: 432813, output: 76902, cache_read: 22710950}
review_status: approved
review_round: 1
review_requested_at: "2026-12-06T16:14:26Z"
work_duration: 1212.4
reviewed_by: "@gpellicciotta"
completion-commit: 722c60cc8063901c4f4687a265dc83b4617723a2
---
# T0377: Make a click uncheck a done to-do, add Details to the log toast, and open quick entry by long-press

## Goals
Build the row clicks that T0374 specified.
A click on a done "at least 1" Times task unchecks it with an Undo toast.
The log toast offers Details, which opens quick entry on the entry just made.
Long-press, right-click, or T0374's key opens quick entry on a Times task without logging.
Completion check: `npx vitest run tests/unit/quick-log.test.js tests/unit/all-tasks.test.js` and `npx playwright test tests/e2e/quick-log-food.spec.js` pass.
Size estimate: 6 files, 300 lines

## Task Execution Steps
- [x] **[Read]**      Read the approved T0374 rules in ui-design.md and the wireframes, task-list.js, and quick-log.js.
- [x] **[Implement]** Author failing unit tests and e2e scenarios for unchecking, Details, long-press, right-click, and the key.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Build the row clicks and the Details toast action.
- [x] **[Verify]**    Run unit and e2e suites, geometry checks at 390 and 1280 px, lint, and the service-worker check.
- [x] **[Doc]**       Update module headers, ui-design.md where the spec left gaps, and CHANGELOG.md.
- [x] **[Visual]**    Screenshot the changed screens before and after at 390 and 1280 px in light and dark.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

- [2026-12-06] **[Implement]**
  Implemented target-1 uncheck with Undo, Details toast editing, and Times quick entry via long-press, right-click, and e.
  - Undeclared files: tests/unit/task-list.test.js, tests/e2e/list.spec.js, docs/specs/ui-design.md.
  - Size note: updated pre-T0374 assertions and added full pointer/keyboard coverage.

- [2026-12-06] **[Visual]**
  Captured and inspected before/after screenshots at 390 and 1280 px in light and dark themes.
  - Before: [390 light](T0377-make-a-click-uncheck-a-done-to-do/before-390-light.png), [1280 dark](T0377-make-a-click-uncheck-a-done-to-do/before-1280-dark.png).
  - After: [390 light](T0377-make-a-click-uncheck-a-done-to-do/after-390-light.png), [1280 dark](T0377-make-a-click-uncheck-a-done-to-do/after-details-1280-dark.png).

- [2026-12-06] **[Verify]**
  Verified 2462 unit tests, 71 Playwright tests with geometry checks, lint, and service-worker hashes.
  - Files touched: 9.
  - Lines touched: 763.
  - Reopenings: 0.

- [2026-12-06] **[Read]**
  Reviewed T0374 row-click specs, wireframes, task-list.js, quick-log.js, and vendored toast behavior.

- [2026-12-06] **[Doc]**
  Updated task-list.js and quick-log.js headers, clarified row-click details in ui-design.md, and added a CHANGELOG entry.

- [2026-12-06] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-06] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-06] **[Complete]**
  Task completed successfully.

