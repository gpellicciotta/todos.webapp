---
id: T0403
owner: "@gemini"
session: antigravity-20261207-d98fd4
needs: []
branch: task/T0403-compute-completion-rate-streaks-averages-and-per-period
worktree: .plan/work/T0403-compute-completion-rate-streaks-averages-and-per-period
status: completed
started_at: "2026-12-07T22:34:46Z"
ended_at: "2026-12-07T22:41:49Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 320.3, input: 125425, output: 21407, cache_read: 5494313}
  review: {turns: 1, duration_s: 85.8, input: 18, output: 5193, cache_read: 374116, cache_write: 40909}
review_status: approved
review_round: 1
review_requested_at: "2026-12-07T22:40:15Z"
reviewed_by: "@claude"
review_session: claude-20261207-b29677
work_duration: 422.1
completion-commit: 70b5e584454ec493206382ef892a03d05f395a86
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
- [x] **[Read]**      Read the Stats Tab section of ui-design.md, STAT-1 to STAT-6, and task-history.js.
- [x] **[Implement]** Author failing unit tests for rate, streaks, ranges, missed and cancelled periods, the open period, and fewer than two periods.
- [x] **[Verify]**    Run the new tests and confirm they fail because stats.js does not exist.
- [x] **[Implement]** Implement stats.js as pure functions over finished occurrences.
- [x] **[Implement]** Add stats.js to PRECACHE in service-worker.js and refresh the precache hashes as precache.test.js requires.
- [x] **[Verify]**    Run the stats tests and the full unit suite.
- [x] **[Doc]**       Add the CHANGELOG.md entry.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-07] **[Verify]**
  Added stats.js with statsOf, 28 unit tests, precache and modulepreload entries, and the changelog bullet; the full unit suite passes, proof in validation-proof.md.

- [2026-12-07] **[Read]**
  Read the Stats Tab spec, STAT-1 to STAT-6, task-history.js, and progress.js.

- [2026-12-07] **[Implement]**
  Wrote failing tests, then stats.js, its precache and modulepreload entries, and refreshed the precache hashes.

- [2026-12-07] **[Doc]**
  Added the CHANGELOG.md bullet under v1.2.1-pre.

- [2026-12-07] **[Implement]**
  Implemented statsOf as pure functions over classified occurrences.

- [2026-12-07] **[Implement]**
  Added stats.js to PRECACHE, bumped VERSION to 2026-12-07.14, and refreshed the hashes.

- [2026-12-07] **[Verify]**
  Confirmed stats.test.js failed with a missing stats.js module before implementing.

- [2026-12-07] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-07] **[Review]**
  Round 1 approved by @claude: TL;DR: `src/js/core/stats.js` meets the goals and the Stats spec; I found no blocking defects.
  - Findings: [review-findings-1.md](T0403-compute-completion-rate-streaks-averages-and-per-period/review-findings-1.md).

- [2026-12-07] **[Complete]**
  Task completed successfully.

