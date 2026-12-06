---
task: T0388
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-06T13:58:19Z
reviewed_commit: "b572682"
base_commit: "2a5ffc7"
branch: task/T0388-send-and-read-the-optional-food-values-on
session: claude-20261206-e86676
session_agent: claude-code
session_created_at: 2026-12-06T13:56:51Z
---
# Review Findings: Task T0388 (Round 1)

## Summary
Approved. The work meets every goal.
- The store validates and keeps `food` on a `log`; it requires `amount`, as the server does.
- Sync, adoption, and backup carry `food`.
- Push and adoption drop `food` for a server older than release 5.1.2.
- Pull keeps `food` on events and merged entries.

I ran these checks in the worktree:
- The completion check suites (store-tasks, backup, push, pull, adopt, server-info): 6 files, 319 tests pass.
- The full unit suite: 87 files, 2444 tests pass.
- `eslint .` reports nothing.
- `npm run check:sw` passes: 178 files match VERSION 2026-12-06.2.

I compared the validation ranges with todos.server `rest-api-spec.md` (log fields, lines 417-449). Name, unit, `unit-kcal`, `quantity`, the `amount` requirement, and the ban on `food` for other event types all match.
The `/api/status` `version` field (release) is the field the new capability reads.

## Defects
None.

## Process Gaps
- Non-blocking: the Execution Log says 15 files and 335 lines against an estimate of 8 files and 300 lines. The log explains the overrun.
- Non-blocking: a server entry cached before this change has no `release`, so `foodValues` stays false until the next status refresh. This fails safe: `food` is dropped, not sent to a server that may reject it.

## Required Rework
None.
