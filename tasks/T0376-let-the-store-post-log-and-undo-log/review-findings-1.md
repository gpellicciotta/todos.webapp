---
task: T0376
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-06T12:26:57Z
reviewed_commit: "b6e6baa"
base_commit: "b405e0d"
branch: task/T0376-let-the-store-post-log-and-undo-log
session: claude-20261206-bff09a
session_agent: claude-code
session_created_at: 2026-12-06T12:25:26Z
---
# Review Findings: Task T0376 (Round 1)

## Summary
Approved. `logEntry` and `undoLog` now post into any earlier occurrence with no 24-hour limit.
Other event types are unchanged: `postEvent` has its own grace path (`postForPrevious`) and does not go through `postLogEvent`.

Checks I ran in the working directory:
- `npx vitest run`: 87 files and 2428 tests passed, including the new tests in `tests/unit/store-tasks.test.js`.
- `npx eslint .`: no output, so it is clean.
- `npm run check:sw`: OK, 178 files match VERSION `2026-12-06.1`.

What the new tests cover:
- Logs and undos in occurrences closed 3, 10, and 370 days ago, with the verdict refolded.
- At-most refolds.
- Reading carry-forward across several occurrences.
- Refusal of unknown occurrences (0, 1.5, 5).
- `complete`, `start`, `cancel`, and `reopen` still refused for a past occurrence.
- Queueing of a late log and undo while connected, with the occurrence not cached locally.
- A `409` refusal: the queued late log is rolled back through `SYN-9`, logged as `rejected`, and dropped from the queue.

The Blocked item in the Execution Log is resolved: the manager decided that a late-event refusal uses the existing `SYN-9` asynchronous rejection path.
`local-store.md` (Late Entries, Grace Entries), the `tasks.js` header, and `CHANGELOG.md` record this.

## Defects
None.

## Process Gaps
- Non-blocking: `src/js/sync/queue.js` was outside the declared scope. The Execution Log records it as an undeclared file touched. The rollback logic for past occurrences is needed, so the change is justified.
- Non-blocking: no test undoes a queued late log before it syncs, which would exercise the `previous` branch of `planUndo` through the user's undo path.
- Non-blocking: no test covers the changed `previous` branch for an imported replay event rolled back after a rejection. The branch now refolds a stored earlier occurrence, where it previously did nothing.
- Non-blocking: the `eventUndoMode` and `planUndo` JSDoc still describe `previous` as a "grace event". It now also covers late log and undo-log entries.
- Non-blocking: in `tests/unit/store-tasks.test.js`, the last new `it` block runs directly into the next one with no blank line.

## Required Rework
None.
