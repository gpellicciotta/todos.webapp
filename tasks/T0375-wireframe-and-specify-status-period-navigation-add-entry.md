---
id: T0375
owner: "@gemini"
needs: []
branch: task/T0375-wireframe-and-specify-status-period-navigation-add-entry
worktree: .plan/work/T0375-wireframe-and-specify-status-period-navigation-add-entry
status: active
started_at: "2026-12-06T14:59:55Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0375: Wireframe and specify Status period navigation, Add entry, entry editing, Status actions, and History Edit entries

## Goals
Wireframe and specify the entry redesign's Status tab and History parts; implement nothing in the app.
T0374's `design/` folder holds the agreed notes, proposal, and screenshots; T0374 already specified the entry form.
Update the requirements, ui-design.md, and the wireframe page for period navigation, Add entry, editing, actions, and Edit entries.
T0380 to T0384 build what this task specifies.
Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
Size estimate: 6 files, 650 lines

## Task Execution Steps
- [ ] **[Read]**      Read T0374's design notes and proposal, and the Task Editor and History sections of ui-design.md.
- [ ] **[Implement]** Author failing wireframe unit and e2e tests for the Status and History states.
- [ ] **[Verify]**    Run the wireframe tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Redraw the Status tab and History wireframes from the proposal, as its states show them.
- [ ] **[Doc]**       Update requirements, ui-design.md, and CHANGELOG.md.
- [ ] **[Verify]**    Run the wireframe tests, lint, the service-worker check, and markdown lint.
- [ ] **[Visual]**    Screenshot the changed wireframes before and after at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

