---
id: T0396
owner: "@gemini"
needs: []
branch: task/T0396-show-food-suggestions-only-once-something-is-typed
worktree: .plan/work/T0396-show-food-suggestions-only-once-something-is-typed
status: active
started_at: "2026-12-06T20:42:23Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0396: Show food suggestions only once something is typed in Food, not when the empty field gets focus

## Goals
The Food combobox opens its suggestions only once something is typed, in quick entry and in Status.
Today `food-picker.js` opens the whole catalogue on focus, so opening quick entry covers its entries at once.
The owner decided this on 2026-12-06.

## Rules
- Focusing an empty Food field, by opening the form, a click, or Tab, shows no suggestions.
- Typing opens them, filtered as today; clearing the field closes them again.
- ArrowDown in an empty field opens the full list, so the keyboard can still browse the catalogue.
- A field that already holds text, such as a chosen food, opens nothing on focus; typing reopens the list.
- Selection, focus loss, and Escape close the list as today; Escape keeps the typed text.
- Add this rule to Food Parts in docs/specs/ui-design.md.

## Task Execution Steps
- [ ] **[Read]**      Read food-picker.js, its focus and input handlers, and the Food Parts rules.
- [ ] **[Implement]** Author failing tests: no list on focus, a list after typing, and ArrowDown on an empty field.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Open the list on input and ArrowDown only.
- [ ] **[Verify]**    Run tests/unit/food-picker.test.js, tests/e2e/quick-log-food.spec.js, lint, and the SW check.
- [ ] **[Doc]**       Update ui-design.md and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot quick entry just after opening, before and after, at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/food-picker.test.js` and `npx playwright test tests/e2e/quick-log-food.spec.js` pass.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.
