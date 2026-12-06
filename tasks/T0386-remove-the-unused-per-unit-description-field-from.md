---
id: T0386
owner: "@gemini"
session: antigravity-20261206-144987
needs: []
branch: task/T0386-remove-the-unused-per-unit-description-field-from
worktree: .plan/work/T0386-remove-the-unused-per-unit-description-field-from
status: active
started_at: "2026-12-06T10:35:32Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 730.9, input: 277600, output: 40983, cache_read: 7085903, cache_write: 0}
work_duration: 65.6
contributors: "@codex"
review_status: pending
review_round: 1
review_requested_at: "2026-12-06T12:38:34Z"
---
# T0386: Remove the unused per-unit description field from the food catalogue format, store, import, and export

## Goals
Remove the per-unit `description` field from the food catalogue, which nothing uses, as the owner decided.
Export stops writing it; import keeps accepting old files that carry it, and drops it.
Update docs/specs/foods-format.md; read the sibling todos.server's food catalogue rules, read-only.
If the service validates the field, record a todos.server follow-up instead of changing it.
Completion check: `npx vitest run tests/unit/foods-file.test.js tests/unit/foods.test.js` passes.
Size estimate: 5 files, 120 lines

## Task Execution Steps
- [x] **[Read]**      Read foods-format.md, the food store and file code, and ADR-0007 in todos.server, read-only.
- [x] **[Implement]** Author failing tests: export without description, import of a file with description.
- [x] **[Verify]**    Run the food tests and confirm they fail for the expected reason.
- [x] **[Implement]** Remove the field from the format, store, export, and validation.
- [x] **[Verify]**    Run the unit suite, lint, and the service-worker check.
- [x] **[Doc]**       Update foods-format.md and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Read]**
  The food editor and catalogue display unit notes; the task specification incorrectly says the screen does not show them. ADR-0007 says the server stores food settings without field validation.

- [2026-12-06] **[Blocked]**
  Owner decision needed: remove the existing Note control and discard stored notes, or retain them and revise the requested scope. No code was changed.

- [2026-12-06] **[Review]**
  Manager decision: remove the unit Note column and field too; the owner's backup holds no unit notes. Spec updated.

- [2026-12-06] **[Implement]**
  Removed per-unit description from store, import/export, Foods UI, CSS, gallery, wireframes, and specs. Size note: 14 files touched across code, UI, specs, and tests must land together.

- [2026-12-06] **[Verify]**
  Passed 2422 unit tests, ESLint, SW check, 82 E2E tests, and visual checks.
  - Before: [before-1280-light.png](T0386-remove-the-unused-per-unit-description-field-from/before-1280-light.png) and [before-390-light.png](T0386-remove-the-unused-per-unit-description-field-from/before-390-light.png).
  - After: [after-1280-light.png](T0386-remove-the-unused-per-unit-description-field-from/after-1280-light.png), [after-390-light.png](T0386-remove-the-unused-per-unit-description-field-from/after-390-light.png), [after-1280-dark.png](T0386-remove-the-unused-per-unit-description-field-from/after-1280-dark.png).
  - Files touched: 14.
  - Lines touched: 185.
  - Reopenings: 0.

- [2026-12-06] **[Review]**
  Round 1 requested (mode: agent).

