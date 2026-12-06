---
id: T0379
owner: "@gemini"
needs: []
branch: task/T0379-replace-the-food-picker-with-one-food-field
worktree: .plan/work/T0379-replace-the-food-picker-with-one-food-field
status: active
started_at: "2026-12-06T19:37:38Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0379: Replace the food picker with one Food field, a plain kcal number, Quantity, and the kcal sum

## Goals
Build the food parts that T0374 specified, in quick entry and in the Status Log form.
One Food combobox lists one option per food and unit; a plain number offers that many kcal as a plain amount.
Quantity and the kcal sum follow; Log logs that one food, and the separate Add step goes.
Completion check: `npx vitest run tests/unit/food-picker.test.js tests/unit/quick-log.test.js` and `npx playwright test tests/e2e/quick-log-food.spec.js` pass.
Size estimate: 7 files, 380 lines

## Task Execution Steps
- [ ] **[Read]**      Read the approved T0374 food rules and wireframes, food-picker.js, quick-log.js, and task-editor.js.
- [ ] **[Implement]** Author failing unit tests and e2e scenarios for food-and-unit options, a plain number, and logging one food.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Rebuild the food picker as the food parts on the entry form.
- [ ] **[Verify]**    Run unit and e2e suites, geometry checks at 390 and 1280 px, lint, and the service-worker check.
- [ ] **[Doc]**       Update module headers, ui-design.md where the spec left gaps, and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot the changed screens before and after at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

