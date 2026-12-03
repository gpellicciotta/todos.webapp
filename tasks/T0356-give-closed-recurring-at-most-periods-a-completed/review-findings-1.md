---
task: T0356
round: 1
verdict: rejected
blocking: 2
reviewer: "@codex"
reviewed_at: 2026-12-03T22:36:11Z
reviewed_commit: "964b960"
base_commit: "a918c2a"
branch: task/T0356-give-closed-recurring-at-most-periods-a-completed
session: codex-20261203-37b39e
session_agent: codex
session_created_at: 2026-12-03T22:35:10Z
---
# Review Findings: Task T0356 (Round 1)

## Summary

**[Decided]** Reject: missing readings receive the wrong verdict, and previously closed periods lose their History verdict.
The required unit command passed: 207 tests across two files.

## Defects

1. **Blocking:** `opened()` initializes every period with progress 0, including reading goals.
   `planRollOver()` closes those periods directly, so an at-most reading with no reading becomes completed instead of failed.
   This also affects skipped periods created during a multi-period roll-over.
   Reproduced with a daily at-most reading goal: both closed periods returned progress 0 and status completed.
2. **Blocking:** Existing closed at-most occurrences retain their previously stored open status.
   `occurrencesOfTask()` reads those records directly, and this change adds no migration or refold.
   Removing the History fallback consequently changes their Completed or Failed verdict to Missed or Partly done.
   Their stored status also remains open in summaries, contrary to the task goal.

## Process Gaps

None.

## Required Rework

- Preserve missing-reading semantics through roll-over, including skipped periods, and test the store-level behavior.
- Repair previously stored closed at-most occurrences before removing the History fallback, with regression coverage for existing data.