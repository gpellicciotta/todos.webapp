---
id: T0401
owner: "@gemini"
session: antigravity-20261207-282c6e
needs: []
branch: task/T0401-round-the-pace-of-check-count-goals-down
worktree: .plan/work/T0401-round-the-pace-of-check-count-goals-down
status: completed
started_at: "2026-12-07T22:42:06Z"
ended_at: "2026-12-07T22:46:48Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 164.4, input: 99416, output: 11367, cache_read: 2144555}
  review: {turns: 2, duration_s: 72.8, input: 24, output: 4028, cache_read: 427636, cache_write: 51644}
review_status: approved
review_round: 2
review_requested_at: "2026-12-07T22:46:10Z"
review_session: claude-20261207-4fee6f
work_duration: 280.7
reviewed_by: "@claude"
completion-commit: 66d33c45b82811cd86258b7ef4bf775bbb8788cf
---
# T0401: Round the pace of Check count goals down to whole checks when judging behind pace

## Goals
A Check count goal moves in whole checks, but pace is continuous, so a user who checks once a day on a 7-check week trails the pace line whenever a day is part gone.
Judge a Check count goal against the pace rounded down to whole checks: behind pace when done checks are fewer than the whole checks the window asks for.
Time, Amount, and Latest value goals keep their continuous pace.
The "pace now" text of the meter shows the whole number; the marker position stays on the share of the window gone.
So 1 of 3 checks is on track at half the week and behind from two thirds, and the spec example changes.
Completion check: `npx vitest run tests/unit/progress.test.js tests/unit/task-editor.test.js`
Size estimate: 5 files, 60 lines

## Task Execution Steps
- [x] **[Read]**      Read trackOf and paceNow in progress.js and the pace rules in ui-design.md and TSK-22.
- [x] **[Implement]** Author failing unit tests for whole-check pace on a 7-check week and a 3-check week.
- [x] **[Verify]**    Run the new tests and confirm they fail because the pace is fractional.
- [x] **[Implement]** Round the pace down for Check count goals in paceNow and judge trackOf against it.
- [x] **[Verify]**    Run the progress and task editor unit tests; move fixtures that assumed 1 of 3 at half.
- [x] **[Doc]**       Replace the 1-of-3-at-half example in ui-design.md, update TSK-22 and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-07] **[Doc]**
  Rounded Check count pace down in progress.js; tests, ui-design.md, CHANGELOG.md updated; see validation-proof.md.

- [2026-12-07] **[Read]**
  Read trackOf and paceNow in progress.js, and the pace rules in ui-design.md and TSK-22.

- [2026-12-07] **[Implement]**
  Added failing unit tests for whole-check pace on 3-check and 7-check weeks.

- [2026-12-07] **[Verify]**
  New tests failed with fractional pace 1.5 and a behind-pace verdict at half week.

- [2026-12-07] **[Implement]**
  Rounded paceNow down for Check count goals and judged trackOf against it.

- [2026-12-07] **[Verify]**
  progress and task-editor tests pass, 187 of 187; fixtures moved from 1 of 3 to 0 of 3 at half.

- [2026-12-07] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-07] **[Review]**
  Round 1 rejected by @claude: The code and tests meet the goals, but the CHANGELOG.md edit is malformed, so the change is rejected.
  - Findings: [review-findings-1.md](T0401-round-the-pace-of-check-count-goals-down/review-findings-1.md).

- [2026-12-07] **[Doc]**
  Fixed the literal backslash-n in CHANGELOG.md after review round 1; TSK-22 in requirements.md left unchanged because the pace rule lives in ui-design.md.

- [2026-12-07] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-07] **[Review]**
  Round 2 approved by @claude: Round 1's only required rework is done, and the task is approved.
  - Findings: [review-findings-2.md](T0401-round-the-pace-of-check-count-goals-down/review-findings-2.md).

- [2026-12-07] **[Complete]**
  Task completed successfully.

