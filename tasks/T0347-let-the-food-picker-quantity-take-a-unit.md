---
id: T0347
owner: "@codex"
needs: []
branch: task/T0347-let-the-food-picker-quantity-take-a-unit
worktree: .plan/work/T0347-let-the-food-picker-quantity-take-a-unit
status: active
started_at: "2026-12-01T22:42:46Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0347: Let the food picker Quantity take a unit, such as 250 g or 120 kcal, and convert it to kcal

## Goals
Let the food picker Quantity accept a count, a weight, a volume, or kcal, not only a number.
Convert a weight or volume against the selected unit, so 250 g of "100g" at 77 kcal gives 192.5 kcal.
Match every Counters `calculateKcal` case, and also accept decimal commas and cl, dl, and mg.
Refuse incompatible input, such as 250 g against "1 slice", instead of guessing like Counters.
Show the calculation in the picker sum and the entered quantity in the Comment food line.
The full grammar, examples, and test plan are in [technical-spec.md](T0347-let-the-food-picker-quantity-take-a-unit/technical-spec.md).

## Task Execution Steps
- [ ] **[Read]**      Read the technical spec, food-picker.js, and Counters calculateKcal in counter-value-panel.mjs.
- [ ] **[Implement]** Write unit tests for the quantity parser and kcal conversion table in the spec.
- [ ] **[Implement]** Extend food-picker unit tests and the quick log e2e test with unit quantities.
- [ ] **[Verify]**    Run the new tests and record their failure output.
- [ ] **[Implement]** Add src/js/core/food-quantity.js and use it in the food picker.
- [ ] **[Implement]** Add the new module to the service worker precache and modulepreload list.
- [ ] **[Verify]**    Run unit, e2e, and lint suites; check geometry at 390 and 1280 px.
- [ ] **[Doc]**       Update ui-design.md Quick Log, requirements FOOD-3, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.
