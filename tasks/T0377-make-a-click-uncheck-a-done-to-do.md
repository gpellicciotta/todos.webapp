---
id: T0377
owner: "@gemini"
needs: []
branch: task/T0377-make-a-click-uncheck-a-done-to-do
worktree: .plan/work/T0377-make-a-click-uncheck-a-done-to-do
status: active
started_at: "2026-12-06T15:54:15Z"
ended_at: —
review: human
preview: none
protocol: standard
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
- [ ] **[Read]**      Read the approved T0374 rules in ui-design.md and the wireframes, task-list.js, and quick-log.js.
- [ ] **[Implement]** Author failing unit tests and e2e scenarios for unchecking, Details, long-press, right-click, and the key.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Build the row clicks and the Details toast action.
- [ ] **[Verify]**    Run unit and e2e suites, geometry checks at 390 and 1280 px, lint, and the service-worker check.
- [ ] **[Doc]**       Update module headers, ui-design.md where the spec left gaps, and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot the changed screens before and after at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

