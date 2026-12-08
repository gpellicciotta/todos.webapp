---
id: T0399
owner: "@claude"
session: claude-20261208-c180ec
needs: []
branch: task/T0399-show-the-finished-today-only-checkbox-right-of
worktree: .plan/work/T0399-show-the-finished-today-only-checkbox-right-of
status: completed
started_at: "2026-12-07T20:14:25Z"
ended_at: "2026-12-08T08:05:03Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 493.2, input: 324497, output: 34296, cache_read: 7470595, cache_write: 30909}
work_duration: 397.2
review_status: approved
review_round: 1
review_requested_at: "2026-12-08T07:25:03Z"
reviewed_by: "@gpellicciotta"
contributors: "@gemini"
completion-commit: 804f93a64affaa795838e54e3c4dc3e09d782026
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

### Screenshots
- Before: [390](T0399-show-the-finished-today-only-checkbox-right-of/before-status-390.png), [1280](T0399-show-the-finished-today-only-checkbox-right-of/before-status-1280.png).
- After: [390](T0399-show-the-finished-today-only-checkbox-right-of/after-status-390.png), [1280](T0399-show-the-finished-today-only-checkbox-right-of/after-status-1280.png).

## Task Execution Steps
- [x] **[Read]**      Read the View Options and Finished today only sections of ui-design.md and the layout alignment rules.
- [x] **[Implement]** Author failing unit and e2e tests for brace placement and the tip-level checkbox, using geometry.js.
- [x] **[Verify]**    Run the new tests and confirm they fail for the missing brace.
- [x] **[Implement]** Render the brace and checkbox in view-controls.js and views.css, tying the three finished statuses.
- [x] **[Implement]** Draw the same in ui-wireframes.html and the gallery Status popover samples.
- [x] **[Verify]**    Run the tests, then check alignment, icon edges, and proximity at 390 and 1280 px.
- [x] **[Doc]**       Update CHANGELOG.md, and ui-design.md or the style guide if the final layout differs.
- [x] **[Visual]**    Screenshot Status filter before and after at 390 and 1280 px.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-07] **[Review]**
  Review raised from agent to human.

- [2026-12-07] **[Verify]**
  Implemented brace, wireframe states, gallery samples, CHANGELOG, SW VERSION .12. Unit suite passes (2517). Playwright could not start: a sandbox proxy answers every local port, so the webServer check fails. Not bypassed; e2e unrun. See validation-proof.md.

- [2026-12-07] **[Suspended]**
  Continuation checkpoint suspended the task: needs human action: Playwright webServer starts: http_proxy 127.0.0.1:50830 answers every local port, so the port-in-use check fails; run the specs where it.... Next action: Playwright webServe...

- [2026-12-08] **[Verify]**
  Fixed list view-options test and verified unit, e2e, lint, and service-worker checks.
  - Undeclared: app-components.css, behaviors.spec.js, service-worker.js, sw-precache-hashes.json.
  - Size note: 10 files, 231 lines; kept single UI task.
  - Unit: 60 passed; e2e: 101 passed; lint: clean.

- [2026-12-08] **[Visual]**
  Captured before and after Status filter screenshots at 390 and 1280 px.

- [2026-12-08] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-08] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-08] **[Implement]**
  Merged main into the task branch, resolved changelog and service worker conflicts, bumped VERSION to 2026-12-08.4, regenerated hashes.
  - Vitest: 90 files, 2548 tests passed; check:sw OK.
  - Playwright not rerun: proxy blocks webServer here.

- [2026-12-08] **[Complete]**
  Task completed successfully.

