---
id: T0328
owner: "@codex"
session: codex-20261201-21ea2f
needs: []
branch: task/T0328-add-a-food-store-over-synced-todos-food
worktree: .plan/work/T0328-add-a-food-store-over-synced-todos-food
status: active
started_at: "2026-12-01T00:39:11Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 321.8, input: 51621, output: 9395, cache_read: 2391040, cache_write: 0}
review_status: pending
review_round: 1
review_requested_at: "2026-12-01T00:44:40Z"
---
# T0328: Add a food store over synced todos.food settings, with validation, find, and change events

## Goals
Add `src/js/core/foods.js`, a food store that keeps each food as the synced setting `todos.food.{{food-id}}`.
It lists, gets, finds, creates, updates, and deletes foods, and validates them per `docs/specs/foods-format.md`.
Add `todos.food.*` to `SYNCED_SETTINGS`, so foods follow the account and work offline and in local mode.
Notify listeners when foods change locally or arrive from another device.
See [technical-spec.md](T0328-add-a-food-store-over-synced-todos-food/technical-spec.md) for the API and tests.

## Task Execution Steps
- [x] **[Read]**      Read foods-format.md, preferences.js, sync/settings.js, list-find.js, and lib/uuid7.js.
- [x] **[Implement]** Author unit tests for validation, CRUD, find, and change events, and the sync e2e case.
- [x] **[Verify]**    Run the new tests and confirm they fail for the missing module.
- [x] **[Implement]** Implement foods.js and add todos.food.* to SYNCED_SETTINGS.
- [x] **[Verify]**    Run npm test, npm run lint, and the settings sync e2e spec.
- [x] **[Doc]**       Update docs/specs/local-store.md if it lists synced settings, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Verify]**
  Confirmed the missing-module failure before implementation; full tests, lint, browser sync, and service-worker checks passed.

- [2026-12-01] **[Implement]**
  Added undeclared service-worker, preload, and sync-test changes required for offline caching and cleanup verification.

- [2026-12-01] **[Verify]**
  Markdown lint reported six existing issues outside changed lines; concurrent test execution timed out once and passed sequentially.

- [2026-12-01] **[Verify]**
  Recorded task outcomes.
  - Files touched: 7.
  - Lines touched: 35.
  - Reopenings: 0.

- [2026-12-01] **[Read]**
  Reviewed the food format, preferences, sync, matching, and UUID modules.

- [2026-12-01] **[Doc]**
  Documented synced food storage and added the changelog entry.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: agent).

