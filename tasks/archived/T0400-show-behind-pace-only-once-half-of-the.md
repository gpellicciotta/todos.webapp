---
id: T0400
owner: "@gemini"
session: antigravity-20261207-dfb7fe
needs: []
branch: task/T0400-show-behind-pace-only-once-half-of-the
worktree: .plan/work/T0400-show-behind-pace-only-once-half-of-the
status: completed
started_at: "2026-12-07T20:08:29Z"
ended_at: "2026-12-07T22:33:50Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 229.3, input: 181575, output: 11539, cache_read: 2382130}
  review: {turns: 1, duration_s: 64.8, input: 48437, output: 2659, cache_read: 564207}
review_status: approved
review_round: 1
review_requested_at: "2026-12-07T20:11:06Z"
reviewed_by: "@gemini"
review_session: antigravity-20261207-91fbde
work_duration: 326.0
completion-commit: bd14b3bd577ec35d7cca82b7708123b364d4daa4
---
# T0400: Show behind pace only once half of the window is gone, then judge it by the pace of the window

## Goals
Today an "at least" goal is behind pace as soon as its progress share trails the share of the window gone, so a task with nothing done is flagged seconds after its start.
Add a grace period: behind pace needs at least half of the window gone; from then on the existing pace comparison applies.
So 1 of 3 checks is not behind pace on day 2 of a week, but is from the middle of day 4.
Keep `PACE_GRACE = 0.5` as one named constant in progress.js, so the task row, status line, history, and editor message agree.
Update `TSK-22`, ui-design.md, and the unit tests; the pace marker on the meter stays.
Completion check: `npx vitest run tests/unit/progress.test.js tests/unit/task-list.test.js tests/unit/task-editor.test.js`
Size estimate: 6 files, 80 lines

## Task Execution Steps
- [x] **[Read]**      Read trackOf in progress.js, the On track rules in ui-design.md, and TSK-22.
- [x] **[Implement]** Author failing unit tests for the grace period at 0%, 49%, and 50% of the window.
- [x] **[Verify]**    Run the new tests and confirm they fail because behind pace shows from the start.
- [x] **[Implement]** Add PACE_GRACE to progress.js and require it in trackOf before behind pace.
- [x] **[Verify]**    Run the progress, task list, and task editor unit tests; move affected fixtures past half.
- [x] **[Doc]**       Update TSK-22, ui-design.md, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-07] **[Complete]**
  Added PACE_GRACE 0.5 to progress.js; behind pace needs half the window gone; 274 tests pass.
  - Proof in validation-proof.md.

- [2026-12-07] **[Read]**
  Read trackOf, the On track rules, and TSK-22.

- [2026-12-07] **[Verify]**
  Authored grace period test; it failed because PACE_GRACE was undefined.

- [2026-12-07] **[Implement]**
  Added PACE_GRACE and required it in trackOf; moved the task list fixture past half.

- [2026-12-07] **[Doc]**
  Updated ui-design.md, requirements.md, and CHANGELOG.md.

- [2026-12-07] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-07] **[Review]**
  Round 1 approved by @gemini: Adds PACE_GRACE = 0.5 to progress.js; trackOf returns on-track while less than half of the window is gone.
  - Findings: [review-findings-1.md](T0400-show-behind-pace-only-once-half-of-the/review-findings-1.md).

- [2026-12-07] **[Suspended]**
  Circuit breaker tripped after 3 consecutive completion refusals.

- [2026-12-07] **[Complete]**
  Task completed successfully.

