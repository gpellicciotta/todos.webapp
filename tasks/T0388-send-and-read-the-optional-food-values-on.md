---
id: T0388
owner: "@gemini"
session: antigravity-20261206-b49b7e
needs: []
branch: task/T0388-send-and-read-the-optional-food-values-on
worktree: .plan/work/T0388-send-and-read-the-optional-food-values-on
status: active
started_at: "2026-12-06T13:46:25Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 615.4, input: 508515, output: 51546, cache_read: 8087628}
review_status: pending
review_round: 1
review_requested_at: "2026-12-06T13:56:50Z"
---
# T0388: Send and read the optional food values on log entries in the store, sync, and backup, where the server supports them

## Goals
Let a food `log` carry its food values in the store: food name, unit name, unit kcal, and quantity.
todos.server T0332 added them as an optional `food` object on `log` events, from server release 5.1.2.
The store keeps them locally, sync sends them only to a server that supports them, and backups carry them.
T0379 logs food with these values and T0382 edits from them; until then, edits derive them from the comment.
Completion check: `npx vitest run tests/unit/store-tasks.test.js tests/unit/backup.test.js` and the sync push tests pass.
Size estimate: 8 files, 300 lines

## Task Execution Steps
- [x] **[Read]**      Read the `food` object in todos.server rest-api-spec.md, read-only, and server-info.js.
- [x] **[Implement]** Author failing tests: store, push with and without support, pull, and backup round trip.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Add `food` to the log input, events store, push, pull, merge, and backup.
- [x] **[Verify]**    Run the unit suite, lint, and the service-worker check.
- [x] **[Doc]**       Update local-store.md, backup-format.md, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Filed after todos.server T0332 landed the server side of the food values.

- [2026-12-06] **[Implement]**
  Added optional food values on log entries across store, sync queue, push, adopt, server-info, and backup, with service worker bump.

- [2026-12-06] **[Verify]**
  Verified unit suite (87 files, 2444 tests), ESLint, and service worker check. Size note: 15 counted files cover store, sync, backup, tests, and specs together.
  - Files touched: 15.
  - Lines touched: 335.
  - Reopenings: 0.

- [2026-12-06] **[Read]**
  Reviewed todos.server rest-api-spec food object rules and server-info.js capabilities.

- [2026-12-06] **[Verify]**
  Ran newly authored food tests in red phase and confirmed 20 expected failures across 6 test files.

- [2026-12-06] **[Doc]**
  Updated local-store.md, backup-format.md, and CHANGELOG.md for optional food values on log entries.

- [2026-12-06] **[Review]**
  Round 1 requested (mode: agent).

