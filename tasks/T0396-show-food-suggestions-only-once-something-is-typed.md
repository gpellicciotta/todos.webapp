---
id: T0396
owner: "@gemini"
session: antigravity-20261206-c9c2c7
needs: []
branch: task/T0396-show-food-suggestions-only-once-something-is-typed
worktree: .plan/work/T0396-show-food-suggestions-only-once-something-is-typed
status: completed
started_at: "2026-12-06T20:42:23Z"
ended_at: "2026-12-06T20:54:54Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 585.7, input: 174561, output: 34607, cache_read: 4875140}
  review: {turns: 1, duration_s: 146.9, input: 73470, output: 7364, cache_read: 799418}
review_status: approved
review_round: 1
review_requested_at: "2026-12-06T20:52:21Z"
reviewed_by: "@gemini"
review_session: antigravity-20261206-a6c7fa
work_duration: 751.8
completion-commit: 180bd232796b245b1aaf25cbbf8b256600c33963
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
- [x] **[Read]**      Read food-picker.js, its focus and input handlers, and the Food Parts rules.
- [x] **[Implement]** Author failing tests: no list on focus, a list after typing, and ArrowDown on an empty field.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Open the list on input and ArrowDown only.
- [x] **[Verify]**    Run tests/unit/food-picker.test.js, tests/e2e/quick-log-food.spec.js, lint, and the SW check.
- [x] **[Doc]**       Update ui-design.md and CHANGELOG.md.
- [x] **[Visual]**    Screenshot quick entry just after opening, before and after, at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/food-picker.test.js` and `npx playwright test tests/e2e/quick-log-food.spec.js` pass.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Implement]**
  Opened Food combobox suggestions only on non-empty input or ArrowDown, bumped service worker VERSION, and updated docs and CHANGELOG.

- [2026-12-06] **[Verify]**
  Verified red-phase failures, then confirmed all tests, lint, and service worker check pass.
  - Unit suite: 88 files, 2483 tests passed.
  - Affected E2E: 11 tests passed across 390 and 1280 px.
  - ESLint clean and SW VERSION 2026-12-06.11 matched.

- [2026-12-06] **[Visual]**
  Captured before and after quick-entry screenshots at 390 and 1280 px in light and dark themes.
  - Before: [390 light](T0396-show-food-suggestions-only-once-something-is-typed/before-quick-entry-390-light.png), [1280 light](T0396-show-food-suggestions-only-once-something-is-typed/before-quick-entry-1280-light.png).
  - After: [390 light](T0396-show-food-suggestions-only-once-something-is-typed/after-quick-entry-390-light.png), [1280 light](T0396-show-food-suggestions-only-once-something-is-typed/after-quick-entry-1280-light.png).
  - Dark: [390 before](T0396-show-food-suggestions-only-once-something-is-typed/before-quick-entry-390-dark.png), [390 after](T0396-show-food-suggestions-only-once-something-is-typed/after-quick-entry-390-dark.png), [1280 after](T0396-show-food-suggestions-only-once-something-is-typed/after-quick-entry-1280-dark.png).

- [2026-12-06] **[Verify]**
  Recorded task outcomes.
  - Files touched: 8.
  - Lines touched: 116.
  - Reopenings: 0.

- [2026-12-06] **[Read]**
  Read food-picker.js, Food Parts in ui-design.md, and all Food combobox unit and E2E tests.

- [2026-12-06] **[Doc]**
  Added the Food suggestions trigger rules to Food Parts in ui-design.md and recorded the change in CHANGELOG.md.

- [2026-12-06] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-06] **[Review]**
  Round 1 approved by @gemini: Approved.
  - Findings: [review-findings-1.md](T0396-show-food-suggestions-only-once-something-is-typed/review-findings-1.md).

- [2026-12-06] **[Complete]**
  Task completed successfully.

