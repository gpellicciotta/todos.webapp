---
id: T0366
owner: "@codex"
session: codex-20261204-49361e
needs: []
branch: task/T0366-add-a-settings-switch-that-hides-sidebar-lists
worktree: .plan/work/T0366-add-a-settings-switch-that-hides-sidebar-lists
status: suspended
started_at: "2026-12-03T23:09:03Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0366: Add a Settings switch that hides sidebar lists without open tasks

## Goals
Build the Hide lists without open tasks switch as T0363 approved it, in a Sidebar section of Settings.
Off by default; when on, the sidebar leaves out lists whose open count is 0.
The current list always shows, the find field still finds hidden lists, and the Lists screen shows every list.
Keyboard navigation moves only between shown rows; a list that gains an open task returns in its place.
Completion check: `npx vitest run tests/unit/layout.test.js tests/unit/settings.test.js` and `npx playwright test tests/e2e/sidebar-find.spec.js` pass.
Size estimate: 10 files, 300 lines
Size note: above the typical line; account sync adds preferences.js, backup-settings.js, and a test to the switch.

## Task Execution Steps
- [x] **[Read]**      Read the approved T0363 wireframe and rules, layout.js, list-counts.js, and settings.js.
- [x] **[Implement]** Author failing unit tests for the switch and sidebar rows, and an e2e scenario.
- [x] **[Verify]**    Run the tests and confirm they fail.
- [x] **[Implement]** Add the Settings switch and the sidebar row rule.
- [x] **[Verify]**    Run unit and e2e suites, lint, and the service-worker check.
- [x] **[Doc]**       Update ui-design.md and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot Settings and the sidebar with the switch on and off at 1280 px.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Decided]**
  The user chose account sync for the switch, and a muted hidden-lists count line after the sidebar rows.

- [2026-12-04] **[Verify]**
  Targeted unit and browser tests, ESLint, and service-worker verification passed. Full suite failed on a timing threshold and an existing database-version assertion.

- [2026-12-04] **[Visual]**
  Captured and inspected 1280-pixel light-mode Settings and sidebar states; dark-mode and 390-pixel geometry verification remain.
  - Before: T0366-add-a-settings-switch-that-hides-sidebar-lists/before-off.png.
  - After: T0366-add-a-settings-switch-that-hides-sidebar-lists/after-on.png.

- [2026-12-04] **[Verify]**
  Files touched: 11; lines touched: 153; reopenings: 0. Markdown lint reported five pre-existing issues.

- [2026-12-04] **[Read]**
  Read the approved design, task specification, sidebar rendering, counts, and settings code.

- [2026-12-04] **[Implement]**
  Added failing-first unit coverage, an integration scenario, the synced switch, backup validation, and sidebar filtering.

- [2026-12-04] **[Doc]**
  Updated the UI specification and changelog for the account-synced switch.

- [2026-12-04] **[Verify]**
  Blocked by full-suite failures and unfinished dark-mode and 390-pixel geometry verification; completion validation reports unfinished visual evidence.

