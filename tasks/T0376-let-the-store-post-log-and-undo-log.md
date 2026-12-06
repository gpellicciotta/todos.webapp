---
id: T0376
owner: "@codex"
session: codex-20261206-8f15b5
needs: []
branch: task/T0376-let-the-store-post-log-and-undo-log
worktree: .plan/work/T0376-let-the-store-post-log-and-undo-log
status: active
started_at: "2026-12-06T10:33:23Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 107.3, input: 50025, output: 3850, cache_read: 872192, cache_write: 0}
work_duration: 112.8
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
- [ ] **[Read]**      Read the late-event rules in the service business logic spec, read-only, in the sibling todos.server.
- [ ] **[Implement]** Author failing store tests for logs and undos in a week-old and a year-old occurrence.
- [x] **[Verify]**    Run the store tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Allow log and undo-log into any earlier occurrence, locally and through the sync queue.
- [ ] **[Verify]**    Run the unit suite and lint.
- [ ] **[Doc]**       Update local-store.md, the store header, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Verify]**
  Historical-entry tests failed on the previous-occurrence restriction, then passed after the local change. Service refusals arrive asynchronously after store writes return.

- [2026-12-06] **[Blocked]**
  A service refusal cannot reach the original store caller under the offline queue contract. Decide whether asynchronous rejection reporting satisfies this requirement or whether writes must wait for sync.

- [2026-12-06] **[Review]**
  Manager decision: a late-event refusal uses the existing SYN-9 rejection path; no synchronous store error. Spec updated.

