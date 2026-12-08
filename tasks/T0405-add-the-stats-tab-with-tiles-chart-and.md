---
id: T0405
owner: "@claude"
session: claude-20261208-49f14f
needs: []
branch: task/T0405-add-the-stats-tab-with-tiles-chart-and
worktree: .plan/work/T0405-add-the-stats-tab-with-tiles-chart-and
status: active
started_at: "2026-12-08T08:51:17Z"
ended_at: —
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 1806.8, input: 2, output: 3}
work_duration: 1848.8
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
- [ ] **[Implement]** Add the task-stats.js view and wire it as the Stats tab in task-editor.js.
- [ ] **[Implement]** Set the tab strip to --text-sm and add the new file to the service-worker precache.
- [ ] **[Visual]**    Screenshot weekly, daily, tooltip, table, and new states in both themes; compare with the wireframe.
- [ ] **[Verify]**    Run the task editor e2e tests, the unit suite, and the wireframe tests.
- [ ] **[Doc]**       Add the CHANGELOG.md entry and update the wireframe notes if the build diverges.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Verify]**
  New Stats tab tests fail because the Stats tab is missing; four tabs found.

