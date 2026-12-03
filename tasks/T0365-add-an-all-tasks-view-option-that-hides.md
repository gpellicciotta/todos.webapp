---
id: T0365
owner: "@codex"
needs: []
branch: task/T0365-add-an-all-tasks-view-option-that-hides
worktree: .plan/work/T0365-add-an-all-tasks-view-option-that-hides
status: active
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
- [ ] **[Read]**      Read the approved T0363 wireframe and rules, groupTasks, and view-controls.js.
- [ ] **[Implement]** Author failing unit tests for the grouping rule and checkbox, and an e2e scenario.
- [ ] **[Verify]**    Run the tests and confirm they fail.
- [ ] **[Implement]** Add the grouping rule and the checkbox.
- [ ] **[Verify]**    Run unit and e2e suites, lint, and the service-worker check.
- [ ] **[Doc]**       Update ui-design.md and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot All tasks grouped by List with the option on and off at 390 and 1280 px.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.
