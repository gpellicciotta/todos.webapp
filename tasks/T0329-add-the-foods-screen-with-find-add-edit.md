---
id: T0329
owner: "@codex"
session: codex-20261201-ce62a5
needs: []
branch: task/T0329-add-the-foods-screen-with-find-add-edit
worktree: .plan/work/T0329-add-the-foods-screen-with-find-add-edit
status: active
started_at: "2026-12-01T00:46:59Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 838.7, input: 207648, output: 23402, cache_read: 9577728, cache_write: 0}
  review: {turns: 1, duration_s: 216.9, input: 42, output: 10312, cache_read: 1175096, cache_write: 56713}
review_status: pending
review_round: 2
review_requested_at: "2026-12-01T01:05:10Z"
review_session: claude-20261201-165c24
work_duration: 862.3
---
# T0329: Add the Foods screen with find, add, edit, and delete, reachable from the user menu

## Goals
Add the Foods screen at `#/foods`, listing foods by name with their units and a find field.
Add the food editor at `#/foods/new` and `#/foods/{{food-id}}` to add, edit, and delete foods, with Undo.
Add a Foods item to the user menu between Recycle bin and Settings.
Build on the food store of T0328 and follow the Foods screen section of `docs/specs/ui-design.md`.
See [technical-spec.md](T0329-add-the-foods-screen-with-find-add-edit/technical-spec.md) for files and tests.

## Task Execution Steps
- [x] **[Read]**      Read the Foods screen spec, its wireframe, foods.js, list-editor.js, and recycle-bin.js.
- [x] **[Visual]**    Capture a before screenshot of the open user menu.
- [x] **[Implement]** Author unit tests for the view, editor, routes, and menu item, and the e2e spec.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Implement the Foods view, editor, routes, menu item, and styles.
- [x] **[Verify]**    Run npm test, npm run lint, and the Foods e2e spec.
- [x] **[Visual]**    Capture after screenshots of the menu, list, empty state, and editor, light and dark.
- [x] **[Doc]**       Update CHANGELOG.md and any Help text that lists the menu items.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Verify]**
  Captured browser screenshots and recorded test output in validation-proof.md.

- [2026-12-01] **[Implement]**
  Added Foods navigation, editor, validation, undo, and offline caching.

- [2026-12-01] **[Implement]**
  Additional files support shell titles, editor accessibility, offline caching, documentation, and existing menu tests.
  - Added CHANGELOG.md, docs/design/ui-wireframes.html, scripts/sw-precache-hashes.json.
  - Added src/index.html, src/js/ui/layout.js, src/js/views/editor-panel.js, src/service-worker.js.
  - Added tests/unit/layout.test.js and tests/unit/user-menu.test.js.

- [2026-12-01] **[Verify]**
  Recorded task outcomes.
  - Files touched: 17.
  - Lines touched: 352.
  - Reopenings: 0.

- [2026-12-01] **[Read]**
  Reviewed the Foods specification, wireframe, store, editor, and recycle bin.

- [2026-12-01] **[Visual]**
  Captured [before](T0329-add-the-foods-screen-with-find-add-edit/before-menu.png) and [after](T0329-add-the-foods-screen-with-find-add-edit/light-1440-list.png); validation proof links all views.

- [2026-12-01] **[Doc]**
  Updated the changelog and user menu wireframe caption.

- [2026-12-01] **[Verify]**
  Correction: the committed diff has 351 changed lines across 17 files, including new files.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-01] **[Review]**
  Round 1 rejected by @claude: Rejected for one blocking defect: adding the Foods menu item broke two existing e2e tests in `tests/e2e/shell.spec.js`.
  - Findings: [review-findings-1.md](T0329-add-the-foods-screen-with-find-add-edit/review-findings-1.md).

- [2026-12-01] **[Implement]**
  Updated menu expectations and fixed duplicate-name focus before unit errors.

- [2026-12-01] **[Verify]**
  Recorded the failing focus regression, 70 passing browser tests, and passing unit and lint checks.

- [2026-12-01] **[Implement]**
  Touched tests/e2e/shell.spec.js to update the two reviewed menu expectations.

- [2026-12-01] **[Review]**
  Round 2 requested (mode: agent).

