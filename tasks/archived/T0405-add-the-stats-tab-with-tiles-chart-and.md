---
id: T0405
owner: "@claude"
session: claude-20261208-49f14f
needs: []
branch: task/T0405-add-the-stats-tab-with-tiles-chart-and
worktree: .plan/work/T0405-add-the-stats-tab-with-tiles-chart-and
status: completed
started_at: "2026-12-08T08:51:17Z"
ended_at: "2026-12-08T15:48:47Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 4, duration_s: 2854.2, input: 88, output: 27371, cache_read: 9732396, cache_write: 278035}
work_duration: 2854.2
review_status: approved
review_round: 2
review_requested_at: "2026-12-08T11:30:16Z"
reviewed_by: "@gpellicciotta"
completion-commit: b9a271f0fe3f5ec1a20cd3e101f1f0f299e12aee
---
# T0405: Add the Stats tab with tiles, chart, and table to the recurring task editor

## Goals
Add the Stats tab to the task editor of recurring tasks only, as the fifth tab after History (`STAT-1` to `STAT-4`).
Show the range control (12 periods, 30 periods, All), four tiles, the outcome chart with its target line and tooltip, the Chart/Table switch, and the empty state, from `core/stats.js`.
A table row opens Status at that period; one-off tasks keep four tabs.
Set the strip of every editor tab list to `--text-sm` so five tabs fit 390 px.
Match #task-editor-stats in ui-wireframes.html.
Completion check: `npx playwright test tests/e2e/task-editor.spec.js`
Size estimate: 5 files, 120 lines

## Task Execution Steps
- [x] **[Read]**      Read the Stats Tab section of ui-design.md, task-editor.js tab code, and task-history.js.
- [x] **[Implement]** Author failing e2e tests for tab presence, ranges, tooltip, table links, empty state, and geometry at 390 and 1280 px.
- [x] **[Verify]**    Run the new tests and confirm they fail because the tab is missing.
- [x] **[Implement]** Add the task-stats.js view and wire it as the Stats tab in task-editor.js.
- [x] **[Implement]** Set the tab strip to --text-sm and add the new file to the service-worker precache.
- [x] **[Visual]**    Screenshot weekly, daily, tooltip, table, and new states in both themes; compare with the wireframe.
- [x] **[Verify]**    Run the task editor e2e tests, the unit suite, and the wireframe tests.
- [x] **[Doc]**       Add the CHANGELOG.md entry and update the wireframe notes if the build diverges.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Verify]**
  New Stats tab tests fail because the Stats tab is missing; four tabs found.

- [2026-12-08] **[Implement]**
  Added task-stats.js and wired the Stats tab into task-editor.js for recurring tasks only; tab strip set to --text-sm; precache updated.

- [2026-12-08] **[Decided]**
  Empty state follows the wireframe text; daily tasks read Today ends on Mon 2 Nov. Table head names the unit and measure.

- [2026-12-08] **[Doc]**
  Added the CHANGELOG entry and updated the Stats Tab text in ui-design.md; wireframe unchanged.

- [2026-12-08] **[Visual]**
  Compared Stats states with the wireframe in both themes at 390 and 1280 px.
  - Before: [editor-tabs-light-390](T0405-add-the-stats-tab-with-tiles-chart-and/before-editor-tabs-light-390.png) [editor-tabs-dark-390](T0405-add-the-stats-tab-with-tiles-chart-and/before-editor-tabs-dark-390.png) [editor-tabs-light-1280](T0405-add-the-stats-tab-with-tiles-chart-and/before-editor-tabs-light-1280.png) [editor-tabs-dark-1280](T0405-add-the-stats-tab-with-tiles-chart-and/before-editor-tabs-dark-1280.png)
  - After weekly: [stats-weekly-390-light](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-weekly-390-light.png) [stats-weekly-390-dark](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-weekly-390-dark.png) [stats-weekly-1280-light](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-weekly-1280-light.png) [stats-weekly-1280-dark](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-weekly-1280-dark.png)
  - After daily: [stats-daily-390-light](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-daily-390-light.png) [stats-daily-390-dark](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-daily-390-dark.png) [stats-daily-1280-light](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-daily-1280-light.png) [stats-daily-1280-dark](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-daily-1280-dark.png)
  - After tooltip: [stats-tooltip-390-light](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-tooltip-390-light.png) [stats-tooltip-390-dark](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-tooltip-390-dark.png) [stats-tooltip-1280-light](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-tooltip-1280-light.png) [stats-tooltip-1280-dark](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-tooltip-1280-dark.png)
  - After table: [stats-table-390-light](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-table-390-light.png) [stats-table-390-dark](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-table-390-dark.png) [stats-table-1280-light](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-table-1280-light.png) [stats-table-1280-dark](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-table-1280-dark.png)
  - After new: [stats-new-1280-light](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-new-1280-light.png) [stats-new-1280-dark](T0405-add-the-stats-tab-with-tiles-chart-and/after-stats-new-1280-dark.png)

- [2026-12-08] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-08] **[Review]**
  Round 1 rejected by @gpellicciotta: Review by Claude at the owner's request.
  - Findings: [review-findings-1.md](T0405-add-the-stats-tab-with-tiles-chart-and/review-findings-1.md).

- [2026-12-08] **[Verify]**
  Rework round 1: tooltip containment tests failed first (left edge 4 px and right edge 467 px at 390 px).

- [2026-12-08] **[Implement]**
  Shifted the chart tooltip sideways inside the panel and screen; added geometry assertions and first, middle, last column checks.

- [2026-12-08] **[Verify]**
  Eslint, vitest, check:sw, and the task editor, service worker, and PWA e2e specs pass; see validation-proof.md.

- [2026-12-08] **[Decided]**
  Size note: 8 files and 451 lines against 5 files and 120 lines; tests, service worker, and docs were not estimated.

- [2026-12-08] **[Verify]**
  Recorded task outcomes.
  - Files touched: 8.
  - Lines touched: 451.
  - Reopenings: 0.

- [2026-12-08] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-08] **[Review]**
  Round 2 approved by @gpellicciotta.

- [2026-12-08] **[Complete]**
  Task completed successfully.

