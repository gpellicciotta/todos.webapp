---
id: T0328
owner: "@codex"
needs: []
branch: task/T0328-add-a-food-store-over-synced-todos-food
worktree: .plan/work/T0328-add-a-food-store-over-synced-todos-food
status: active
started_at: "2026-12-01T00:39:11Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0328: Add a food store over synced todos.food settings, with validation, find, and change events

## Goals
Add `src/js/core/foods.js`, a food store that keeps each food as the synced setting `todos.food.{{food-id}}`.
It lists, gets, finds, creates, updates, and deletes foods, and validates them per `docs/specs/foods-format.md`.
Add `todos.food.*` to `SYNCED_SETTINGS`, so foods follow the account and work offline and in local mode.
Notify listeners when foods change locally or arrive from another device.
See [technical-spec.md](T0328-add-a-food-store-over-synced-todos-food/technical-spec.md) for the API and tests.

## Task Execution Steps
- [ ] **[Read]**      Read foods-format.md, preferences.js, sync/settings.js, list-find.js, and lib/uuid7.js.
- [ ] **[Implement]** Author unit tests for validation, CRUD, find, and change events, and the sync e2e case.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the missing module.
- [ ] **[Implement]** Implement foods.js and add todos.food.* to SYNCED_SETTINGS.
- [ ] **[Verify]**    Run npm test, npm run lint, and the settings sync e2e spec.
- [ ] **[Doc]**       Update docs/specs/local-store.md if it lists synced settings, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.
