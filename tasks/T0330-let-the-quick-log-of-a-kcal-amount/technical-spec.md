## Technical Specifications
Behavior comes from the Quick Log section of `docs/specs/ui-design.md` (updated by T0327).
The design source is [design.md](../T0327-specify-the-foods-requirements-foods-screen-quick-log/design.md).

### Rules
- `createQuickLog` takes a new optional `foods` option: the valid entries of `listFoods()`, or none.
- The From food part shows only when `goal.measure === 'amount'`, `goal.unit` equals `kcal` ignoring case, and `foods` is not empty.
- It comes first, above the Amount, and holds:
  - Food: a combobox filtering by name with `foldText`, with listbox keyboard support.
  - Unit: a select of the chosen food's units, defaulting to the first.
  - Quantity: above 0, at most 3 decimals, defaulting to 1; an invalid quantity shows a field error.
- With all three set, Amount becomes `quantity × kcal` rounded to 3 decimals, and stays editable.
- Label becomes `{{quantity}} × {{food}} ({{unit}})`, unless the user typed a label; it then shows instead of hiding under + More.
- Changing food, unit, or quantity recomputes both, but never overwrites a label the user typed.
- A "Manage foods" link opens `#/foods` and closes the quick log.
- `parseEntry` and the posted `log` event stay unchanged; the existing label limit and errors apply.
- `task-list.js` passes `foods` when it opens the quick log; nothing else reads foods.

### Declared Files
- src/js/views/quick-log.js
- src/js/views/task-list.js
- src/css/views.css
- tests/unit/quick-log.test.js
- tests/e2e/quick-log-food.spec.js

Size estimate: 5 files, 330 lines.

### Tests
- Unit: The part shows for an amount goal in `kcal` or `KCAL` with foods, and hides for `kg`, a time goal, or no foods.
- Unit: Food "Aardappelen", unit "100g gekookt" (93 kcal), quantity 2.5 fill Amount 232.5 and Label `2.5 × Aardappelen (100g gekookt)`.
- Unit: A typed label survives a change of quantity.
- Unit: Quantity 0, -1, and 1.2345 show a field error and fill nothing.
- Unit: The submitted entry holds only `amount` and `label`.
- Integration: `quick-log-food.spec.js` creates a food and a daily kcal goal, logs from the food, and sees the progress and the label in History.

Completion check: `npm test`, `npm run lint`, and `npx playwright test tests/e2e/quick-log-food.spec.js` pass, with before and after screenshots linked in the task file.
