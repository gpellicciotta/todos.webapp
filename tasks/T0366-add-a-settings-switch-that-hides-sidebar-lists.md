---
id: T0366
owner: "@codex"
session: codex-20261204-49361e
needs: []
branch: task/T0366-add-a-settings-switch-that-hides-sidebar-lists
worktree: .plan/work/T0366-add-a-settings-switch-that-hides-sidebar-lists
status: completed
started_at: "2026-12-03T23:09:03Z"
ended_at: "2026-12-04T07:23:23Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 394.0, input: 102443, output: 11969, cache_read: 3607808, cache_write: 0}
work_duration: 402.6
review_status: approved
review_round: 1
reviewed_by: "@gpellicciotta"
completion-commit: 0d958a6f71716b47280752f63d58a8b4a50740f3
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
- [x] **[Visual]**    Screenshot Settings and the sidebar with the switch on and off at 1280 px.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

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
  - [Before screenshot](T0366-add-a-settings-switch-that-hides-sidebar-lists/before-off.png).
  - [After screenshot](T0366-add-a-settings-switch-that-hides-sidebar-lists/after-on.png).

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

- [2026-12-04] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-04] **[Review]**
  Review lowered from human to agent by @gpellicciotta: Initial UI review done; technical follow-up review can be done by agent.

- [2026-12-04] **[Suspended]**
  Completion refused after approval: task file validation failed (2 issues). Fix the cause, then run 'plan tasks stop T0366 --status completed'.
  - line 1: TF017 Completed UI task is missing before and after screenshot links.
  - line 39: TF022 Completed task has unchecked execution step: 'Screenshot Settings and the sidebar with...

- [2026-12-04] **[Visual]**
  Inspected Settings and sidebar in light and dark at 390 and 1280 pixels. Verified spacing and checked for console and network errors.
  - 390 px light, [off](T0366-add-a-settings-switch-that-hides-sidebar-lists/390-light-off.png) and [on](T0366-add-a-settings-switch-that-hides-sidebar-lists/390-light-on.png).
  - 390 px dark, [off](T0366-add-a-settings-switch-that-hides-sidebar-lists/390-dark-off.png) and [on](T0366-add-a-settings-switch-that-hides-sidebar-lists/390-dark-on.png).
  - 1280 px light, [off](T0366-add-a-settings-switch-that-hides-sidebar-lists/1280-light-off.png) and [on](T0366-add-a-settings-switch-that-hides-sidebar-lists/1280-light-on.png).
  - 1280 px dark, [off](T0366-add-a-settings-switch-that-hides-sidebar-lists/1280-dark-off.png) and [on](T0366-add-a-settings-switch-that-hides-sidebar-lists/1280-dark-on.png).

- [2026-12-04] **[Verify]**
  Playwright verification session 43586 used local server PID 17484 and stopped it. All feature checks passed. The full suite's notes schema assertion also fails on main.

- [2026-12-04] **[Verify]**
  Measured the task against current main after resolving integration conflicts.
  - Files touched: 9.
  - Lines touched: 142.
  - Reopenings: 0.

- [2026-12-04] **[Complete]**
  Task completed successfully.

