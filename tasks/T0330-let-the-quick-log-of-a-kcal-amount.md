---
id: T0330
owner: "@codex"
needs: []
branch: task/T0330-let-the-quick-log-of-a-kcal-amount
worktree: .plan/work/T0330-let-the-quick-log-of-a-kcal-amount
status: active
started_at: "2026-12-01T01:11:31Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0330: Let the quick log of a kcal amount goal compute an entry from a food, unit, and quantity

## Goals
Add a "From food" part to the quick log of an `amount` goal with unit `kcal`, when at least one food exists.
Choosing a food, unit, and quantity fills the Amount with quantity times kcal and a snapshot Label.
The entry still holds only an amount and a label, so later food edits never change history.
Follow the Quick Log section of `docs/specs/ui-design.md` and build on the food store of T0328.
See [technical-spec.md](T0330-let-the-quick-log-of-a-kcal-amount/technical-spec.md) for rules and tests.

## Task Execution Steps
- [ ] **[Read]**      Read the Quick Log spec, its wireframe, quick-log.js, task-list.js, and foods.js.
- [ ] **[Visual]**    Capture a before screenshot of the quick log of a kcal goal.
- [ ] **[Implement]** Author unit tests for the picker rules and the e2e logging case.
- [ ] **[Verify]**    Run the new tests and confirm they fail.
- [ ] **[Implement]** Implement the From food part and pass foods from task-list.js.
- [ ] **[Verify]**    Run npm test, npm run lint, and the affected e2e specs.
- [ ] **[Visual]**    Capture after screenshots of the picker, compact and wide, light and dark.
- [ ] **[Doc]**       Update CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.
