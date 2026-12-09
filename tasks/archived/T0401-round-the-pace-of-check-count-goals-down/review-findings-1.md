---
task: T0401
round: 1
verdict: rejected
blocking: 1
reviewer: "@claude"
reviewed_at: 2026-12-07T22:45:24Z
reviewed_commit: "9f0a327e"
base_commit: "70b5e58"
branch: task/T0401-round-the-pace-of-check-count-goals-down
session: claude-20261207-b85271
session_agent: claude-code
session_created_at: 2026-12-07T22:44:39Z
---
# Review Findings: Task T0401 (Round 1)

## Summary
The code and tests meet the goals, but the CHANGELOG.md edit is malformed, so the change is rejected.
`paceNow` floors the pace for Check count goals, with an epsilon guarding float noise such as `3 * (2/3)`.
`trackOf` judges those goals by `value < paceNow`, and Time, Amount, and Latest value goals keep the continuous pace.
The marker position still uses `windowShare`.
The "pace now" text shows the whole number: `Math.round(pace * 10) / 10` leaves an integer unchanged.
The new tests cover 3-check and 7-check weeks, the 2/3 boundary, and an Amount goal that stays continuous.
The completion check `npx vitest run tests/unit/progress.test.js tests/unit/task-editor.test.js` passes: 187 of 187.
The `ui-design.md` example now reads "1 of 3 on track at half the week, behind from two thirds".
The "Behind pace: half the week is gone, 0 of 3 done." example in `ui-design.md` matches the updated fixture.

## Defects
1. **Blocking** — `CHANGELOG.md:10` contains a literal `\n` where a line break was meant.
   The new entry and the existing "Shortened multi-day entry times…" entry share one line, so the changelog renders them as a single bullet with a stray `\n`.
   Fix: put the "Rounded the pace of Check count goals…" bullet and the "Shortened multi-day entry times…" bullet on separate lines.

## Process Gaps
- The task goal says to update TSK-22, but `docs/requirements.md` is unchanged.
  That is acceptable: TSK-22 there reads "show progress against the goal, and whether the task is on track", and the pace rule lives in `ui-design.md` under `(TSK-22)`.
  Say so in the task log if the update was deliberately skipped.
- No e2e or browser verification of the pace text was recorded.
  The change is logic and text only, and the unit tests cover it, so this is non-blocking.

## Required Rework
1. Fix `CHANGELOG.md:10` so the new entry and the "Shortened multi-day entry times…" entry are separate bullets with no literal `\n`.
