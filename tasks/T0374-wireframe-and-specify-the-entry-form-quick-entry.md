---
id: T0374
owner: "@gemini"
session: antigravity-20261206-31203d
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
  worker: {turns: 2, duration_s: 767.6, input: 55814, output: 3158, cache_read: 729600, cache_write: 0}
work_duration: 5520.0
contributors: "@codex"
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
- [x] **[Verify]**    Run the wireframe tests and confirm they fail for the expected reason.
- [x] **[Implement]** Redraw the quick entry and row click wireframes from the proposal, as its states show them.
- [x] **[Doc]**       Update requirements, ui-design.md, visual-style-guide.md where needed, and CHANGELOG.md.
- [x] **[Verify]**    Run the wireframe tests, lint, the service-worker check, and markdown lint.
- [x] **[Visual]**    Screenshot the changed wireframes before and after at 390 and 1280 px in light and dark.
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

- [2026-12-06] **[Implement]**
  Redrew row-clicks and quick-entry wireframes from the proposal with measure-specific fields, food combobox, inline edit, and aligned entry rows.

- [2026-12-06] **[Doc]**
  Updated requirements, ui-design.md, visual-style-guide.md, and CHANGELOG.md for measure-based row clicks, quick entry, shared entry form, and food parts.

- [2026-12-06] **[Visual]**
  Captured before and after wireframe screenshots at 390 and 1280 px in light and dark themes.
  - Before: [before-quick-log-form-1280-light.png](T0374-wireframe-and-specify-the-entry-form-quick-entry/before-quick-log-form-1280-light.png).
  - After: [after-quick-entry-time-1280-light.png](T0374-wireframe-and-specify-the-entry-form-quick-entry/after-quick-entry-time-1280-light.png).
  - Review page: [review.html](T0374-wireframe-and-specify-the-entry-form-quick-entry/review.html).

- [2026-12-06] **[Verify]**
  All 11 wireframe unit tests, 38 Playwright tests, ESLint, service-worker check, and markdown lint on edited specs passed.
  - Files touched: 6.
  - Lines touched: 482.
  - Reopenings: 0.

