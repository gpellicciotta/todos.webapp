---
id: T0365
owner: "@codex"
session: codex-20261204-ecdb2b
needs: []
branch: task/T0365-add-an-all-tasks-view-option-that-hides
worktree: .plan/work/T0365-add-an-all-tasks-view-option-that-hides
status: suspended
started_at: "2026-12-03T23:16:02Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0365: Add an All tasks view option that hides list groups without open tasks

## Goals
Build the Hide lists without open tasks option of All tasks as T0363 approved it.
It shows in the Group by section only while All tasks is grouped by List, off by default.
`groupTasks` then leaves out each list group, No list included, whose list has no To do or In progress task.
It persists with the All tasks options and counts for Reset.
Completion check: `npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js` and `npx playwright test tests/e2e/all-tasks.spec.js` pass.
Size estimate: 7 files, 200 lines

## Task Execution Steps
- [x] **[Read]**      Read the approved T0363 wireframe and rules, groupTasks, and view-controls.js.
- [x] **[Implement]** Author failing unit tests for the grouping rule and checkbox, and an e2e scenario.
- [x] **[Verify]**    Run the tests and confirm they fail.
- [x] **[Implement]** Add the grouping rule and the checkbox.
- [x] **[Verify]**    Run unit and e2e suites, lint, and the service-worker check.
- [x] **[Doc]**       Update ui-design.md and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot All tasks grouped by List with the option on and off at 390 and 1280 px.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-04] **[Read]**
  Read the approved wireframe, grouping rules, and view controls.

- [2026-12-04] **[Implement]**
  Added failing grouping and control tests, then implemented persisted visibility and distinct visible counts.

- [2026-12-04] **[Verify]**
  Affected unit and browser tests, lint, and service-worker checks passed. Full unit suite exposed baseline database-version mismatch and a concurrent timing failure.

- [2026-12-04] **[Doc]**
  Updated the UI specification and changelog.

- [2026-12-04] **[Visual]**
  Inspected option on and off at 390 and 1280 pixels; screenshots are linked in validation proof.

- [2026-12-04] **[Verify]**
  Baseline and dark-theme screenshots and the required optical-edge and proximity checks remain incomplete; visual verification is not complete.

- [2026-12-04] **[Verify]**
  Recorded outcomes.
  - Files touched: 10.
  - Lines touched: 123.
  - Reopenings: 0.

