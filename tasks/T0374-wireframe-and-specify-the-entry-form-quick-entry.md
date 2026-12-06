---
id: T0374
owner: "@codex"
session: codex-20261206-142c9d
needs: []
branch: task/T0374-wireframe-and-specify-the-entry-form-quick-entry
worktree: .plan/work/T0374-wireframe-and-specify-the-entry-form-quick-entry
status: active
started_at: "2026-12-06T10:31:21Z"
ended_at: —
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 98.1, input: 55814, output: 3158, cache_read: 729600, cache_write: 0}
work_duration: 104.8
---
# T0374: Wireframe and specify the entry form, quick entry, and row clicks of the entry redesign

## Goals
Wireframe and specify the entry redesign's entry form, quick entry, food parts, and row clicks; implement nothing in the app.
The owner agreed the design on 2026-12-06; this task's `design/` folder holds the notes, proposal, and screenshots.
Update the requirements, ui-design.md, and the wireframe page; T0375 covers Status and History.
T0377, T0378, and T0379 build what this task specifies.
Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
Size estimate: 6 files, 650 lines

## Task Execution Steps
- [x] **[Read]**      Read design/design-notes.md, the proposal screens, Task Row, Quick Log, and Foods in ui-design.md.
- [x] **[Implement]** Author failing wireframe unit and e2e tests for the entry form, quick entry, and row clicks.
- [ ] **[Verify]**    Run the wireframe tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Redraw the quick entry and row click wireframes from the proposal, as its states show them.
- [ ] **[Doc]**       Update requirements, ui-design.md, visual-style-guide.md where needed, and CHANGELOG.md.
- [ ] **[Verify]**    Run the wireframe tests, lint, the service-worker check, and markdown lint.
- [ ] **[Visual]**    Screenshot the changed wireframes before and after at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

- [2026-12-06] **[Verify]**
  Added initial wireframe tests; unit and browser runs fail because quick-entry and row-clicks screens are absent. Implementation and verification remain incomplete.

- [2026-12-06] **[Review]**
  Manager: not blocked. Continue past the red phase: redraw the wireframes, update the docs, verify, then request review.

