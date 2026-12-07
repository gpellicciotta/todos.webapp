---
id: T0399
owner: "@gemini"
session: antigravity-20261207-726841
needs: []
branch: task/T0399-show-the-finished-today-only-checkbox-right-of
worktree: .plan/work/T0399-show-the-finished-today-only-checkbox-right-of
status: active
started_at: "2026-12-07T20:14:25Z"
ended_at: —
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 372.2, input: 171495, output: 29234, cache_read: 6397696}
work_duration: 397.2
---
# T0399: Show the Finished today only checkbox right of a curly brace around Completed, Failed, and Cancelled in the Status filter

## Goals
The design of T0300 (`TV-14`, ui-design.md "View Options") puts "Finished today only" right of a curly brace around Completed, Failed, and Cancelled.
The wireframe and the app lost it: ui-wireframes.html never drew the Status choices, and the app lists the checkbox below the five statuses.
Draw the brace and checkbox in the Status row of the app, the wireframe, and the gallery's Status popover samples.
The checkbox middle sits level with the brace tip, at 390 and 1280 px, in All tasks and every list view.
The checkbox keeps its behavior, label, and storage.
Completion check: `npx vitest run tests/unit/view-controls.test.js` and `npx playwright test tests/e2e/all-tasks.spec.js tests/e2e/wireframes.spec.js`
Size estimate: 7 files, 160 lines

## Task Execution Steps
- [x] **[Read]**      Read the View Options and Finished today only sections of ui-design.md and the layout alignment rules.
- [x] **[Implement]** Author failing unit and e2e tests for brace placement and the tip-level checkbox, using geometry.js.
- [x] **[Verify]**    Run the new tests and confirm they fail for the missing brace.
- [x] **[Implement]** Render the brace and checkbox in view-controls.js and views.css, tying the three finished statuses.
- [x] **[Implement]** Draw the same in ui-wireframes.html and the gallery Status popover samples.
- [ ] **[Verify]**    Run the tests, then check alignment, icon edges, and proximity at 390 and 1280 px.
- [x] **[Doc]**       Update CHANGELOG.md, and ui-design.md or the style guide if the final layout differs.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-07] **[Review]**
  Review raised from agent to human.

- [2026-12-07] **[Verify]**
  Implemented brace, wireframe states, gallery samples, CHANGELOG, SW VERSION .12. Unit suite passes (2517). Playwright could not start: a sandbox proxy answers every local port, so the webServer check fails. Not bypassed; e2e unrun. See validation-proof.md.

