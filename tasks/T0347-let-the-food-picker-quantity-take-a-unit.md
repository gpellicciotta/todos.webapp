---
id: T0347
owner: "@codex"
session: codex-20261201-157f7b
needs: []
branch: task/T0347-let-the-food-picker-quantity-take-a-unit
worktree: .plan/work/T0347-let-the-food-picker-quantity-take-a-unit
status: completed
started_at: "2026-12-01T22:42:46Z"
ended_at: "2026-12-02T08:24:49Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 5, duration_s: 3200.7, input: 198340, output: 23733, cache_read: 13630848, cache_write: 0}
review_status: approved
review_round: 3
review_requested_at: "2026-12-02T07:16:59Z"
work_duration: 34922.2
reviewed_by: "@gpellicciotta"
completion-commit: 1c598346ce4676a9383210929df9702622d07845
---
# T0347: Let the food picker Quantity take a unit, such as 250 g or 120 kcal, and convert it to kcal

## Goals
Let the food picker Quantity accept a count, a weight, a volume, or kcal, not only a number.
Convert a weight or volume against the selected unit, so 250 g of "100g" at 77 kcal gives 192.5 kcal.
Match every Counters `calculateKcal` case, and also accept decimal commas and cl, dl, and mg.
Also accept fractions, such as 1/2, 1 1/2 kg, and ½, with or without a measure.
Refuse incompatible input, such as 250 g against "1 slice", instead of guessing like Counters.
Show the calculation in the picker sum and the entered quantity in the Comment food line.
The full grammar, examples, and test plan are in [technical-spec.md](T0347-let-the-food-picker-quantity-take-a-unit/technical-spec.md).

## Task Execution Steps
- [x] **[Read]**      Read the technical spec, food-picker.js, and Counters calculateKcal in counter-value-panel.mjs.
- [x] **[Implement]** Write unit tests for the quantity parser and kcal conversion table in the spec.
- [x] **[Implement]** Extend food-picker unit tests and the quick log e2e test with unit quantities.
- [x] **[Verify]**    Run the new tests and record their failure output.
- [x] **[Implement]** Add src/js/core/food-quantity.js and use it in the food picker.
- [x] **[Implement]** Add the new module to the service worker precache and modulepreload list.
- [x] **[Verify]**    Run unit, e2e, and lint suites; check geometry at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md Quick Log, requirements FOOD-3, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Review]**
  Review raised from agent to human.

- [2026-12-01] **[Decided]**
  User asked to add fractions such as 1/2, 1 1/2 kg, and ½, and to refuse incompatible units as planned.
  - Spec updated with fraction grammar, texts, and tests.
  - Review changed to human; the user tries it out.

- [2026-12-01] **[Verify]**
  Unit, browser, lint, and precache checks passed; screenshots cover both themes and widths.

- [2026-12-01] **[Implement]**
  Added quantity conversion and documented the picker behavior.
  - Undeclared files: CHANGELOG.md and scripts/sw-precache-hashes.json.

- [2026-12-01] **[Read]**
  Reviewed the task specification, picker, and Counters conversion.

- [2026-12-01] **[Implement]**
  Added parser and conversion unit cases.

- [2026-12-01] **[Implement]**
  Added picker and browser coverage for measured quantities.

- [2026-12-01] **[Verify]**
  Confirmed new tests failed before implementation.

- [2026-12-01] **[Implement]**
  Included the conversion module in the offline shell.

- [2026-12-01] **[Doc]**
  Updated requirements, design documentation, and changelog.

- [2026-12-01] **[Verify]**
  Recorded outcomes.
  - Files touched: 11.
  - Lines touched: 151.
  - Reopenings: 0.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-01] **[Review]**
  Round 1 rejected by @gpellicciotta: Fractions added to scope on 2026-12-01 are missing.
  - Findings: [review-findings-1.md](T0347-let-the-food-picker-quantity-take-a-unit/review-findings-1.md).

- [2026-12-02] **[Implement]**
  Addressed review findings with fraction parsing, picker text, documentation, and regression coverage.

- [2026-12-02] **[Verify]**
  Fraction and browser tests passed; the full suite passed with one worker after timing failures.

- [2026-12-02] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-02] **[Review]**
  Round 2 rejected by @gpellicciotta: Review by Claude at your request: the approximate weight or volume in the sum is not rounded.
  - Findings: [review-findings-2.md](T0347-let-the-food-picker-quantity-take-a-unit/review-findings-2.md).

- [2026-12-02] **[Implement]**
  Rounded displayed cross-family equivalents to three decimals and added regression cases.

- [2026-12-02] **[Verify]**
  Focused tests reproduced the defect; unit, browser, lint, and precache checks passed after the fix.

- [2026-12-02] **[Review]**
  Round 3 requested (mode: human).

- [2026-12-02] **[Review]**
  Round 3 approved by @gpellicciotta.

- [2026-12-02] **[Verify]**
  Merged main and verified unit, browser, lint, and precache checks; task validation passed.

- [2026-12-02] **[Verify]**
  Merged updated main and verified unit, browser, lint, cache, and task validation checks.

- [2026-12-02] **[Complete]**
  Task completed successfully.

