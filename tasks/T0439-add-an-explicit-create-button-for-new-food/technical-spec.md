### Declared Files
- src/js/views/foods.js
- src/css/views.css
- tests/unit/foods.test.js
- tests/e2e/foods.spec.js
- docs/specs/ui-design.md

### Tests
- Unit: `tests/unit/foods.test.js` asserts `#/foods/new` shows a disabled `Create` button until Name is valid, does not persist on field blur, creates on `Create` or Enter, and discards on close.
- Integration: `tests/e2e/foods.spec.js` verifies creating a food via `#/foods/new` and discarding an unsubmitted draft, with geometry checks at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/foods.test.js` and `npx playwright test tests/e2e/foods.spec.js` pass.
Size estimate: 5 files, 160 lines
