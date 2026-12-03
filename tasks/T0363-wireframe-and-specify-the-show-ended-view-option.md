---
id: T0363
owner: "@codex"
needs: []
branch: task/T0363-wireframe-and-specify-the-show-ended-view-option
worktree: .plan/work/T0363-wireframe-and-specify-the-show-ended-view-option
status: active
started_at: "2026-12-03T22:45:22Z"
ended_at: —
review: human
preview: none
protocol: standard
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
- [ ] **[Read]**      Read View options, Grouping, Sidebar, and Settings in ui-design.md and the wireframe page.
- [ ] **[Implement]** Author failing wireframe unit and e2e tests for the three new controls.
- [ ] **[Verify]**    Run the tests and confirm they fail.
- [ ] **[Implement]** Draw the controls in the View options and Settings wireframes, with ended and hidden examples.
- [ ] **[Doc]**       Add requirements, ui-design.md rules, and a CHANGELOG.md entry.
- [ ] **[Verify]**    Run the wireframe unit and e2e tests and lint.
- [ ] **[Visual]**    Screenshot the changed wireframes at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Decided]**
  The user chose Show ended off by default, and hiding lists without open tasks in both All tasks groups and the sidebar.

- [2026-12-03] **[Decided]**
  The user chose account sync for the sidebar switch, and a muted hidden-lists count line in the sidebar.

