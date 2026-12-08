---
id: T0406
owner: "@claude"
needs: []
branch: task/T0406-add-the-stats-overview-view-and-its-user
worktree: .plan/work/T0406-add-the-stats-overview-view-and-its-user
status: active
started_at: "2026-12-08T08:27:55Z"
ended_at: —
review: human
preview: none
protocol: standard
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
- [ ] **[Read]**      Read the Stats screen section of ui-design.md, router.js, user-menu.js, and the Settings view.
- [ ] **[Implement]** Author failing e2e tests for the menu item, ordering, row link, empty state, and geometry at 390 and 1280 px.
- [ ] **[Verify]**    Run the new tests and confirm they fail because the route is missing.
- [ ] **[Implement]** Add the stats.js view, the #/stats route, and the user menu item.
- [ ] **[Implement]** Add the new file to the service-worker precache and refresh the hashes.
- [ ] **[Visual]**    Screenshot rows and empty states in both themes at 390 and 1280 px; compare with the wireframe.
- [ ] **[Verify]**    Run the e2e suite for the shell and menu, and the unit suite.
- [ ] **[Doc]**       Add the CHANGELOG.md entry and update the wireframe notes if the build diverges.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.
