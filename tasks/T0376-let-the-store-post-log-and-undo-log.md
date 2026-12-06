---
id: T0376
owner: "@gemini"
session: antigravity-20261206-b68d5f
needs: []
branch: task/T0376-let-the-store-post-log-and-undo-log
worktree: .plan/work/T0376-let-the-store-post-log-and-undo-log
status: completed
started_at: "2026-12-06T10:33:23Z"
ended_at: "2026-12-06T12:26:59Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 797.6, input: 394960, output: 56286, cache_read: 8445438, cache_write: 0}
  review: {turns: 1, duration_s: 88.0, input: 20, output: 4104, cache_read: 525440, cache_write: 69822}
work_duration: 195.3
contributors: "@codex"
review_status: approved
review_round: 1
review_requested_at: "2026-12-06T12:25:25Z"
reviewed_by: "@claude"
review_session: claude-20261206-bff09a
completion-commit: 64cf05db8b0a5a8733ff0a37f0b7ff4db4d1199c
---
# T0376: Let the store post log and undo-log events into any earlier occurrence, dropping the 24-hour grace rule

## Goals
Let the task store post `log` and `undo-log` events into any earlier occurrence of a task, not only within 24 hours.
T0375 specifies corrections at any age; this task changes the store only, with no UI.
Name the occurrence explicitly; keep other event types under their current rules.
Surface a service refusal, such as its 7-day late limit, as a clear store error.
Completion check: `npx vitest run tests/unit/store-tasks.test.js` passes.
Size estimate: 4 files, 250 lines

## Task Execution Steps
- [x] **[Read]**      Read postLogEvent, graceOccurrence, and GRACE_MS in src/js/store/tasks.js, and local-store.md.
- [x] **[Read]**      Read the late-event rules in the service business logic spec, read-only, in the sibling todos.server.
- [x] **[Implement]** Author failing store tests for logs and undos in a week-old and a year-old occurrence.
- [x] **[Verify]**    Run the store tests and confirm they fail for the expected reason.
- [x] **[Implement]** Allow log and undo-log into any earlier occurrence, locally and through the sync queue.
- [x] **[Verify]**    Run the unit suite and lint.
- [x] **[Doc]**       Update local-store.md, the store header, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Verify]**
  Historical-entry tests failed on the previous-occurrence restriction, then passed after the local change. Service refusals arrive asynchronously after store writes return.

- [2026-12-06] **[Blocked]**
  A service refusal cannot reach the original store caller under the offline queue contract. Decide whether asynchronous rejection reporting satisfies this requirement or whether writes must wait for sync.

- [2026-12-06] **[Review]**
  Manager decision: a late-event refusal uses the existing SYN-9 rejection path; no synchronous store error. Spec updated.

- [2026-12-06] **[Implement]**
  Allowed log and undo-log in any earlier occurrence, with reading carry-forward and SYN-9 rollback.
  - Undeclared file touched: src/js/sync/queue.js for past-occurrence rollback.
  - Updated local-store.md, tasks.js header, service-worker.js, and CHANGELOG.md.

- [2026-12-06] **[Verify]**
  All 2428 unit tests, ESLint, and service-worker checks pass.
  - Files touched: 5.
  - Lines touched: 292.
  - Reopenings: 0.

- [2026-12-06] **[Read]**
  Reviewed postLogEvent, grace helpers, local-store.md, sync queue rollback, and todos.server late-event rules.

- [2026-12-06] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-06] **[Review]**
  Round 1 approved by @claude: Approved.
  - Findings: [review-findings-1.md](T0376-let-the-store-post-log-and-undo-log/review-findings-1.md).

- [2026-12-06] **[Complete]**
  Task completed successfully.

