---
id: T0403
owner: "@gemini"
needs: []
branch: task/T0403-compute-completion-rate-streaks-averages-and-per-period
worktree: .plan/work/T0403-compute-completion-rate-streaks-averages-and-per-period
status: active
started_at: "2026-12-07T22:34:46Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0403: Compute completion rate, streaks, averages, and per-period outcomes of recurring tasks from their occurrences

## Goals
Add the pure module `src/js/core/stats.js` that turns a recurring task's finished occurrences into the figures of the Stats design (`STAT-1` to `STAT-6`).
It returns the outcome of each period, completion rate, current and best streak, average per period against the goal, and entries, for the last 12 periods, the last 30, or all.
Only finished periods count: a missed period is Failed, a Cancelled one is skipped, and the open period is reported but not counted.
It stores and syncs nothing new, and imports no browser or store code.
Completion check: `npx vitest run tests/unit/stats.test.js`
Size estimate: 2 files, 40 lines

## Task Execution Steps
- [ ] **[Read]**      Read the Stats Tab section of ui-design.md, STAT-1 to STAT-6, and task-history.js.
- [ ] **[Implement]** Author failing unit tests for rate, streaks, ranges, missed and cancelled periods, the open period, and fewer than two periods.
- [ ] **[Verify]**    Run the new tests and confirm they fail because stats.js does not exist.
- [ ] **[Implement]** Implement stats.js as pure functions over finished occurrences.
- [ ] **[Implement]** Add stats.js to PRECACHE in service-worker.js and refresh the precache hashes as precache.test.js requires.
- [ ] **[Verify]**    Run the stats tests and the full unit suite.
- [ ] **[Doc]**       Add the CHANGELOG.md entry.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.
