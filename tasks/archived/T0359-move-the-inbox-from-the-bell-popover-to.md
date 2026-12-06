---
id: T0359
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-03T14:16:21Z"
ended_at: "2026-12-03T22:29:43Z"
review: none
preview: none
protocol: standard
review_status: approved
review_round: 2
review_requested_at: "2026-12-03T17:40:14Z"
reviewed_by: "@giova"
completion-commit: a918c2a56ee1316e06e032816ab950ba91a49466
---
# T0359: Move the inbox from the bell popover to a full #/inbox view that the bell and View all open

## Goals
Build the inbox and broadcast bar as the approved T0358 wireframe draws them.
The bell becomes a link to a full `#/inbox` view, current there; the popover panel goes away.
The broadcast banner moves to `.app__broadcast-bar`, a full-width row under the top bar.
Without a connection, `#/inbox` opens All tasks and sends no request.
Completion check: `npx vitest run tests/unit/inbox-ui.test.js tests/unit/layout.test.js tests/unit/router.test.js` and `npx playwright test tests/e2e/inbox.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 14 files, 500 lines
Size note: above the typical line; the view and bar share inbox.js, layout.js, and their tests, and were approved as one design.

### Screenshots
- Before: panel [390](T0359-move-the-inbox-from-the-bell-popover-to/before-inbox-panel-390.png) [1280](T0359-move-the-inbox-from-the-bell-popover-to/before-inbox-panel-1280.png); banner [390](T0359-move-the-inbox-from-the-bell-popover-to/before-broadcast-banner-390.png) [1280](T0359-move-the-inbox-from-the-bell-popover-to/before-broadcast-banner-1280.png).
- After: view [390](T0359-move-the-inbox-from-the-bell-popover-to/after-inbox-view-390.png) [1280](T0359-move-the-inbox-from-the-bell-popover-to/after-inbox-view-1280.png); bar [390](T0359-move-the-inbox-from-the-bell-popover-to/after-broadcast-bar-390.png) [1280](T0359-move-the-inbox-from-the-bell-popover-to/after-broadcast-bar-1280.png).

## Task Execution Steps
- [x] **[Read]**      Read the inbox view, layout, router, app wiring, and their tests.
- [x] **[Implement]** Author failing unit and e2e tests for the inbox view, bell link, and broadcast bar.
- [x] **[Verify]**    Run the tests and confirm they fail.
- [x] **[Implement]** Add the inbox route and view, the bell link, and the broadcast bar.
- [x] **[Verify]**    Run the unit and e2e suites, lint, and the service-worker check.
- [x] **[Doc]**       Update ui-design.md, visual-style-guide.md, the wireframe, and CHANGELOG.md.
- [x] **[Visual]**    Screenshot the inbox view and broadcast bar at 390 and 1280 px.
- [x] **[Implement]** Rework: one card per notification when wide, and a sticky top toolbar, tests first.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Decided]**
  Built T0359 in a manual worktree, work/T0359-move-the-inbox-from-the-bell-popover-to, to stay apart from a concurrent session; it will merge with --no-ff.

- [2026-12-03] **[Verify]**
  Background full suites: npx vitest run, then npx playwright test --reporter=list (task b19cy0z42).

- [2026-12-03] **[Implement]**
  Undeclared file src/css/views.css: dropped the old .app__broadcasts rule. Size note: 15 files and 667 lines, above the typical line and below the large one, as estimated.

- [2026-12-03] **[Verify]**
  Full unit (2379) and e2e (406) suites, lint, and service-worker check pass; see validation-proof.md.
  - Files touched: 15.
  - Lines touched: 667.
  - Reopenings: 0.

- [2026-12-03] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-03] **[Review]**
  Round 1 rejected by @gpellicciotta: Wide layout: one card per notification, not one big card. Put the selected count and Clear all at the top, sticky. The broadcast is OK.

- [2026-12-03] **[Verify]**
  Reworked per review round 1: wide cards, sticky top toolbar aligned with the rows; all suites green apart from one load flake.
  - Files touched: 18.
  - Lines touched: 828.
  - Reopenings: 1.

- [2026-12-03] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-03] **[Implement]**
  Renamed Clear all, then removed row buttons, Discard all, and Clear selection; the toolbar's bulk Mark read and Discard act on checked rows.
  - Select all plus Discard sends one clear-all request.
  - Unit 2384 of 2384, e2e 410 of 410.

- [2026-12-03] **[Review]**
  Round 2 approved by @giova.

- [2026-12-03] **[Review]**
  Review lowered from human to none by @gpellicciotta: Approved in round 2; the gate tripped on another session's unrelated commit to main.

- [2026-12-03] **[Complete]**
  Task completed successfully.

