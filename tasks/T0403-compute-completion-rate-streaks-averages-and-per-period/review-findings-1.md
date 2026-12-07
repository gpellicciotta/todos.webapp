---
task: T0403
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-07T22:41:46Z
reviewed_commit: "a189a6f2"
base_commit: "bd14b3b"
branch: task/T0403-compute-completion-rate-streaks-averages-and-per-period
session: claude-20261207-b29677
session_agent: claude-code
session_created_at: 2026-12-07T22:40:16Z
---
# Review Findings: Task T0403 (Round 1)

## Summary
TL;DR: `src/js/core/stats.js` meets the goals and the Stats spec; I found no blocking defects.

Verified in the worktree:
- `npx vitest run tests/unit/stats.test.js`: 28 passed.
- `npx vitest run tests/unit`: 90 files, 2546 tests passed.
- `npx eslint src tests/unit/stats.test.js`: exit 0.
- `node scripts/check-sw-version.mjs`: OK, 180 precached files match VERSION 2026-12-07.14.

Checked against the goals and `ui-design.md` (Stats Tab):
- The module is pure and imports only `progress.js`. It uses no browser or store code and stores nothing.
- Ranges 12, 30, and `all` default to 12, and an unknown range throws `RangeError`.
- A missed period counts as Failed, a Cancelled one is skipped, and the open period is reported but never counted in rate or average.
- Streaks span every finished period, a completed open period adds to the streak, and an unfinished one neither adds nor breaks it.
- Entries count live `log` events (minus `undo-log`), include the open period, and report a mean per period.
- Fewer than two finished periods give `enough: false`, and the draw cap is 90 for `all`.
- The classification of `failed` as closed matches how `occurrences.js` folds events: `failed` always sets `close-time`, and a completed recurring period closes only at period end.
- The PRECACHE entry, the modulepreload link, the hashes, and the CHANGELOG bullet are present. The commit message follows the one-sentence rule.

## Defects
None blocking.

## Process Gaps
- Non-blocking, spec gap: an ended series whose final period was completed before its window ended is reported as open.
  - Cause: `end-recurrence` closes the period early, but `classify` in `src/js/core/stats.js` requires `due-time <= now` for `completed`.
  - Effect: I confirmed with a probe that such a period never counts toward rate or average and shows as open, while a failed period closed the same way counts at once.
  - Source: `ui-design.md` does not define the final period of an ended series.
  - Suggested follow-up: decide in the Stats UI task whether a closed period counts as finished regardless of `due-time`. If it does, drop the `ends` check for periods that have a `close-time`. Add a test for it.
- Non-blocking, evidence layout: the Execution Log entries are out of chronological order, and the `[Doc]` and `[Verify]` entries repeat each other. `validation-proof.md` shows the failing run only in abbreviated form.

## Required Rework
None.
