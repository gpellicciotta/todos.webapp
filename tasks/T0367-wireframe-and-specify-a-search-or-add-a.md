---
id: T0367
owner: "@codex"
needs: []
branch: task/T0367-wireframe-and-specify-a-search-or-add-a
worktree: .plan/work/T0367-wireframe-and-specify-a-search-or-add-a
status: suspended
started_at: "2026-12-03T22:52:34Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0367: Wireframe and specify a Search or add a list bar that replaces the floating New list button

## Goals
Wireframe and specify a Search or add a list bar for the Lists screen, like the task and food bars; implement nothing in the app.
It replaces the floating New list button, the 12-list find threshold, and the separate Create list button.
Update `LST-10` and `LST-11` in docs/requirements.md and the Lists rules in docs/specs/ui-design.md and visual-style-guide.md.
T0368 builds it; the technical specification holds the decisions taken with the user.
Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
Size estimate: 6 files, 220 lines

## Task Execution Steps
- [x] **[Read]**      Read Search and Add, Lists Overview, and Many Lists in ui-design.md and the wireframe page.
- [x] **[Implement]** Author failing wireframe unit and e2e tests for the Search or add a list bar.
- [ ] **[Verify]**    Run the tests and confirm they fail.
- [x] **[Implement]** Redraw the Lists, Lists with many lists, and Finding a list wireframes with the bar.
- [x] **[Doc]**       Update requirements, ui-design.md, visual-style-guide.md, and CHANGELOG.md.
- [ ] **[Verify]**    Run the wireframe unit and e2e tests and lint.
- [ ] **[Visual]**    Screenshot the changed wireframes at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Verify]**
  Visual screenshots, geometry assertions, review page, and complete verbatim verification evidence remain outstanding. Markdown lint reported eight pre-existing link and reference issues.

