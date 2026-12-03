---
id: T0364
owner: "@codex"
needs: []
branch: task/T0364-add-the-show-ended-view-option-off-by
worktree: .plan/work/T0364-add-the-show-ended-view-option-off-by
status: active
started_at: "2026-12-03T23:29:27Z"
ended_at: —
review: human
preview: none
protocol: standard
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
- [ ] **[Read]**      Read the approved T0363 wireframe and rules, query.js, and view-controls.js.
- [ ] **[Implement]** Author failing unit tests for the filter and checkbox, and an e2e scenario.
- [ ] **[Verify]**    Run the tests and confirm they fail.
- [ ] **[Implement]** Add the showEnded filter and the Show ended checkbox.
- [ ] **[Verify]**    Run unit and e2e suites, lint, and the service-worker check.
- [ ] **[Doc]**       Update ui-design.md, local-store.md, and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot View options and a view with an ended series at 390 and 1280 px.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.
