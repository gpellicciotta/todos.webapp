---
task: T0347
round: 2
verdict: rejected
blocking: 1
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-02T07:01:12Z
---
# Review Findings: Task T0347 (Round 2)

## Summary
Review by Claude at the owner's request, before the owner's hands-on review.
Fractions, units, refusals, Comment lines, focus, and pointer use work; unit and e2e tests pass.
Layout holds at 390 and 1280 px; one status text shows an unrounded number.

## Defects
- The "≈" equivalent in `calculateFoodQuantity` is not rounded in `src/js/core/food-quantity.js`.
  - `1/3 l` against `100 g` shows `1/3 l ≈ 333.3333333333333 g ÷ 100 g × 77 kcal = 256.667 kcal`.
  - `⅓ l` shows the same; floating-point noise can also hit decimal inputs.
  - Round `equivalent` to three decimals, as the total is, so it reads `≈ 333.333 g`.
  - Add `1/3 l` against `100 g` to the food-quantity and food-picker unit tests with that text.

## Checked
- Live at 390 px with touch and at 1280 px: `250 ml`, `1 1/2 kg`, `½`, `2,5`, `120 kcal`, `1/0`, and `250 oz`.
- `250 g` against `1 slice` disables Add with the specified message.
- A tap chooses the food and closes the suggestions; Add returns focus to Food.
- `npx vitest run tests/unit/food-quantity.test.js tests/unit/food-picker.test.js`: 41 passed.
- `npx playwright test tests/e2e/quick-log-food.spec.js`: 3 passed.
