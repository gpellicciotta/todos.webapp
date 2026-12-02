## Technical Specifications

### Background
- The food picker in [food-picker.js](../../../../src/js/views/food-picker.js) accepts only a positive number.
- It multiplies that number by the selected unit's kcal.
- Counters converts richer input in `calculateKcal` of
  `../counters.server/webapp/js/view/counter-value-panel.mjs`, tested in `clients/js/test/unit.test.mjs`.
- Counters cases to match:
  - `2` against `1 piece (89 kcal)` gives 178.
  - `250 kcal` gives 250, whatever the unit.
  - `500 g` against `1 kg (2000 kcal)` gives 1000.
  - `250 ml` against `1 l (600 kcal)` gives 150.
  - Weight and volume convert at 1 g = 1 ml.
- Counters weaknesses not to copy:
  - It multiplies `250 g` against `1 slice` as 250 slices and only logs an error.
  - It rejects decimal commas.

### Quantity Grammar
- Trim the text and ignore case.
- Optional spaces may separate the number and the measure, so `250g` and `250 g` match.
- Number: one of these forms.
  - Decimal: digits with an optional decimal part of at most three digits.
  - Fraction: `a/b`, such as `1/2` or `3/4`, with whole numbers and `b` above 0.
  - Mixed fraction: `w a/b`, such as `1 1/2`, with one or more spaces.
  - Unicode fraction: `¼`, `½`, `¾`, `⅓`, `⅔`, `⅛`, alone or after a whole number, such as `1½`.
- Spaces around `/` are allowed, so `1 / 2` equals `1/2`.
- Decimals inside fractions, such as `1.5/2`, are invalid.
- The decimal separator is `.` or `,`; thousands separators are not accepted.
- The number must be above 0.
- Measure, optional:
  - Weight: `mg`, `g`, `kg`.
  - Volume: `ml`, `cl`, `dl`, `l`.
  - Energy: `kcal`.
- **[Decided]** No arithmetic, ounces, or cups; these can become follow-up tasks.
- **[Decided]** The user asked for fractions on 2026-12-01; they are in scope.

### Unit Reference
- Read the selected unit's name for its own amount and measure.
- Use the first number followed by a weight or volume measure, as a whole word.
- Examples:
  - `100g baked` → 100 g.
  - `1 l` → 1 l.
  - `slice 30 g` → 30 g.
  - `250ml glass` → 250 ml.
- A bare measure word counts as 1 of it, so `g` → 1 g.
- Names such as `1 slice`, `piece`, or `100 kcal` have no reference measure.

### Conversion
| Quantity           | Unit has measure                          | Unit has no measure  |
| :----------------- | :---------------------------------------- | :------------------- |
| Number only        | number × unit kcal                        | number × unit kcal   |
| `N kcal`           | N                                         | N                    |
| Weight or volume   | N in base ÷ reference in base × unit kcal | Invalid, Add off     |

- Base units: mg, g, and kg convert to g; ml, cl, dl, and l convert to ml.
- **[Decided]** Weight and volume convert at 1 g = 1 ml, as Counters does; the sum shows "≈".
- Round the result to three decimals, as the picker does today.
- Reject a result above the Amount field's existing maximum with the same Add-disabled status.

### Picker Behavior
- Quantity becomes a text field, keeping name `quantity` and default `1`.
- It uses `inputmode="text"`, so phones offer letters, and `autocomplete="off"`.
- Placeholder: `1, 250 g, 120 kcal`.
- A tooltip lists the accepted measures; it must follow the AGENTS.md tooltip rules.
- Sum status texts:
  - Count: `2 × 77 kcal = 154 kcal`.
  - Same family: `250 g ÷ 100 g × 77 kcal = 192.5 kcal`.
  - Weight against volume: `250 ml ≈ 250 g ÷ 100 g × 77 kcal = 192.5 kcal`.
  - Energy: `120 kcal`.
  - Fraction: `1/2 × 77 kcal = 38.5 kcal`; `1 1/2 kg ÷ 100 g × 77 kcal = 1155 kcal`.
  - Fractions show as typed, normalized to single spaces; the result rounds to three decimals.
  - Invalid number: `Enter a quantity above 0, such as 2, 250 g, or 120 kcal.`
  - No reference measure: `1 slice has no weight or volume; enter a count or kcal.`
- The status stays in the existing `aria-live` paragraph; the strong total stays bold.
- Comment food lines:
  - Count: `2 × Bread (100g)`, unchanged from today.
  - Measured: `250 g Bread (100g)`.
  - Energy: `120 kcal Bread (100g)`.
  - Fraction: `1/2 × Bread (piece)` and `1 1/2 kg Bread (100g)`.
- Measured lines normalize the quantity to a space before the measure and a `.` decimal separator.
- Logging still posts a plain amount and comment; the log model and server stay unchanged.

### Layout
- No new elements; keep the Food, Unit, and Quantity row and its alignment.
- A longer status may wrap; it must not push Add out of the sum row at 390 px.
- Follow the [Layout and Alignment Rules](../../../../docs/specs/visual-style-guide.md#layout-and-alignment-rules).

### Declared Files
- src/js/core/food-quantity.js (new)
- src/js/views/food-picker.js
- src/service-worker.js
- src/index.html
- tests/unit/food-quantity.test.js (new)
- tests/unit/food-picker.test.js
- tests/e2e/quick-log-food.spec.js
- docs/specs/ui-design.md
- docs/requirements.md

Size estimate: 7 files, 220 lines

### Tests
- Unit: `food-quantity.test.js` covers the grammar and conversion tables, including every Counters case above.
  Also cover `2,5` → 2.5, `250g` = `250 g`, `0`, `-1`, `1.2345`, `abc`, `250 oz`, and `1 g` against `slice`.
  Also cover cl, dl, and mg conversions, a bare `g` unit, and three-decimal rounding.
  Also cover `1/2`, `1 1/2`, `1 / 2`, `½`, `1½ kg`, `1/3` rounding, `1/0`, `1.5/2`, and `0/2`.
- Unit: `food-picker.test.js` checks the status texts, Add enabling, and the Amount and Comment it writes.
  Cover a count, `250g` against `100g` at 77 kcal, `120 kcal`, and an invalid `250 g` against `1 slice`.
- Integration: `quick-log-food.spec.js` picks Bread with unit `100g` at 77 kcal and enters `250g`.
  It sees 192.5 kcal, presses Add, and finds Amount 192.5 and Comment `250 g Bread (100g)`.
  It then adds `1/2` of a `piece` unit and checks the summed Amount and both Comment lines.
  It then logs and checks the posted entry, and asserts geometry at 390 and 1280 px.

Completion check: `npm test`, `npm run test:e2e -- tests/e2e/quick-log-food.spec.js`, `npm run lint`, and `npm run check:sw` all pass.
