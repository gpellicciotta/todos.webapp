---
id: T0388
owner: "@gemini"
needs: []
branch: task/T0388-send-and-read-the-optional-food-values-on
worktree: .plan/work/T0388-send-and-read-the-optional-food-values-on
status: active
started_at: "2026-12-06T13:46:25Z"
ended_at: —
review: agent
preview: none
protocol: standard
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
- [ ] **[Read]**      Read the `food` object in todos.server rest-api-spec.md, read-only, and server-info.js.
- [ ] **[Implement]** Author failing tests: store, push with and without support, pull, and backup round trip.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Add `food` to the log input, events store, push, pull, merge, and backup.
- [ ] **[Verify]**    Run the unit suite, lint, and the service-worker check.
- [ ] **[Doc]**       Update local-store.md, backup-format.md, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Filed after todos.server T0332 landed the server side of the food values.
