---
task: T0356
round: 2
verdict: rejected
blocking: 2
reviewer: "@codex"
reviewed_at: 2026-12-03T22:41:15Z
reviewed_commit: "38a708e"
base_commit: "a918c2a"
branch: task/T0356-give-closed-recurring-at-most-periods-a-completed
session: codex-20261203-e2b7d9
session_agent: codex
session_created_at: 2026-12-03T22:40:25Z
---
# Review Findings: Task T0356 (Round 2)

## Summary

**[Decided]** Reject: two paths still lose the required verdict or carried reading.
The four relevant unit files passed: 246 tests.

## Defects

1. **Blocking:** `src/js/store/db.js` runs `repairPeriodVerdicts` only when `oldVersion >= 6`.
   A database upgrading directly from version 5 or earlier executes the older migrations but skips this repair.
   Existing closed at-most periods therefore retain the old open verdict, so History and summaries remain incorrect.
2. **Blocking:** `planRollOver` now carries readings into the next occurrence, but `foldLogCache` folds only that occurrence's events without `carriedReading`.
   Store refolds call it after log and undo actions. Undoing the current period's only reading consequently replaces the carried reading with null.
   The next roll-over fails that period even when the previous reading was within the limit.

## Process Gaps

None.

## Required Rework

- Repair existing verdicts for direct upgrades from every supported older schema, with a regression test.
- Preserve the prior reading when refolding a recurring occurrence, including undo, and test the resulting roll-over verdict.
