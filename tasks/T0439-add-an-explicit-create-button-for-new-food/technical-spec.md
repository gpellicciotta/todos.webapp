### Declared Files
- src/js/views/foods.js
- src/css/views.css
- tests/unit/foods.test.js
- tests/e2e/foods.spec.js
- docs/specs/ui-design.md

### Tests
- Unit: `tests/unit/foods.test.js` asserts `#/foods/new` shows secondary `Cancel` and primary `Create` (disabled until valid), does not persist on field blur, coupled unit rows commit with `Cancel` and `Save`, Escape cancels, and dirty panel close asks "Discard changes?".
- Integration: `tests/e2e/foods.spec.js` verifies creating a food draft with units, cancelling edits, and the "Discard changes?" prompt with geometry checks at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/foods.test.js` and `npx playwright test tests/e2e/foods.spec.js` pass.
Size estimate: 5 files, 220 lines
