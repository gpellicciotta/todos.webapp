---
id: T0406
owner: "@claude"
session: claude-20261208-434d1a
needs: []
branch: task/T0406-add-the-stats-overview-view-and-its-user
worktree: .plan/work/T0406-add-the-stats-overview-view-and-its-user
status: active
started_at: "2026-12-08T08:27:55Z"
ended_at: —
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 1365.4, input: 178, output: 62438, cache_read: 15378481, cache_write: 218661}
review_status: rejected
review_round: 1
review_requested_at: "2026-12-08T08:50:53Z"
work_duration: 1380.0
reviewed_by: "@gpellicciotta"
---
# T0406: Add the Stats overview view and its user menu item

## Goals
Add the Stats overview at `#/stats`, opened from a Stats item in the user menu, with a Close Stats control like Settings (`STAT-5`, `STAT-6`).
List one row per recurring task, weakest completion rate first and ended series last, each showing rate, streak, and a strip of dots for the last 12 periods.
A row opens that task on its Stats tab; the empty state names what makes a task appear.
Mark Stats as the current route in the menu.
Match #stats in ui-wireframes.html.
Completion check: `npx playwright test tests/e2e/stats.spec.js`
Size estimate: 6 files, 150 lines

## Task Execution Steps
- [x] **[Read]**      Read the Stats screen section of ui-design.md, router.js, user-menu.js, and the Settings view.
- [x] **[Implement]** Author failing e2e tests for the menu item, ordering, row link, empty state, and geometry at 390 and 1280 px.
- [x] **[Verify]**    Run the new tests and confirm they fail because the route is missing.
- [x] **[Implement]** Add the stats.js view, the #/stats route, and the user menu item.
- [x] **[Implement]** Add the new file to the service-worker precache and refresh the hashes.
- [x] **[Visual]**    Screenshot rows and empty states in both themes at 390 and 1280 px; compare with the wireframe.
- [x] **[Verify]**    Run the e2e suite for the shell and menu, and the unit suite.
- [x] **[Doc]**       Add the CHANGELOG.md entry and update the wireframe notes if the build diverges.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Decided]**
  Rows without two finished periods sort after rated rows; strip holds 12 periods including the open one; connected mode reads service occurrences.

- [2026-12-08] **[Visual]**
  Screenshots and wireframe comparison stored in the companion folder; geometry asserted at 390 and 1280 px.

- [2026-12-08] **[Doc]**
  Row links use ?tab=stats; the Stats tab itself arrives with T0405, so the editor opens on its default tab until then.

- [2026-12-08] **[Verify]**
  Size note: 13 modified files and 202 lines cross the 8-file line; menu, router, and precache edits forced test and index updates that cannot merge apart.

- [2026-12-08] **[Verify]**
  Recorded task outcomes.
  - Files touched: 13.
  - Lines touched: 202.
  - Reopenings: 0.

- [2026-12-08] **[Read]**
  Read the Stats spec, router, user menu, layout, and recycle bin view; before state: [before](T0406-add-the-stats-overview-view-and-its-user/before-stats-route-390.png).

- [2026-12-08] **[Implement]**
  Added stats.js view, #/stats route, Stats menu item, precache entry; after: [after](T0406-add-the-stats-overview-view-and-its-user/after-stats-rows-390-light.png).

- [2026-12-08] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-08] **[Review]**
  Round 1 rejected by @gpellicciotta: Review by Claude at the owner's request.
  - Findings: [review-findings-1.md](T0406-add-the-stats-overview-view-and-its-user/review-findings-1.md).

- [2026-12-08] **[Implement]**
  Review round 1 rework: one-row meta flex, singular strip label, icon-edge and proximity assertions, one-period test; non-blocking gaps fixed.

- [2026-12-08] **[Verify]**
  Size note: plan measures 17 files and 232 lines after rework; the earlier 13 and 202 undercounted. Fixes stay in one view.

- [2026-12-08] **[Verify]**
  Recorded task outcomes.
  - Files touched: 17.
  - Lines touched: 232.
  - Reopenings: 0.

