---
id: T0386
owner: "@codex"
needs: []
branch: task/T0386-remove-the-unused-per-unit-description-field-from
worktree: .plan/work/T0386-remove-the-unused-per-unit-description-field-from
status: active
started_at: "2026-12-06T10:35:32Z"
ended_at: —
review: agent
preview: none
protocol: standard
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
- [ ] **[Read]**      Read foods-format.md, the food store and file code, and ADR-0007 in todos.server, read-only.
- [ ] **[Implement]** Author failing tests: export without description, import of a file with description.
- [ ] **[Verify]**    Run the food tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Remove the field from the format, store, export, and validation.
- [ ] **[Verify]**    Run the unit suite, lint, and the service-worker check.
- [ ] **[Doc]**       Update foods-format.md and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.
