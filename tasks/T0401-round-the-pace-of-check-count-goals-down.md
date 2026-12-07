---
id: T0401
owner: "@gemini"
needs: []
branch: task/T0401-round-the-pace-of-check-count-goals-down
worktree: .plan/work/T0401-round-the-pace-of-check-count-goals-down
status: active
started_at: "2026-12-07T22:42:06Z"
ended_at: —
review: agent
preview: none
protocol: standard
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
- [ ] **[Read]**      Read trackOf and paceNow in progress.js and the pace rules in ui-design.md and TSK-22.
- [ ] **[Implement]** Author failing unit tests for whole-check pace on a 7-check week and a 3-check week.
- [ ] **[Verify]**    Run the new tests and confirm they fail because the pace is fractional.
- [ ] **[Implement]** Round the pace down for Check count goals in paceNow and judge trackOf against it.
- [ ] **[Verify]**    Run the progress and task editor unit tests; move fixtures that assumed 1 of 3 at half.
- [ ] **[Doc]**       Replace the 1-of-3-at-half example in ui-design.md, update TSK-22 and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.
