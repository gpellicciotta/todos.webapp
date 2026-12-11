### Declared Files
- src/js/views/foods.js
- src/css/views.css
- tests/unit/foods-view.test.js
- tests/e2e/foods.spec.js
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/foods-view.test.js` asserts `#/foods/new` shows secondary `Cancel` and primary `Create` (disabled until valid), does not persist on field blur, coupled unit rows commit with `Cancel` and `Save`, Escape cancels, and dirty panel close asks "Discard changes?".
- Integration: `tests/e2e/foods.spec.js` verifies creating a food draft with units, cancelling edits, and the "Discard changes?" prompt with geometry checks at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/foods-view.test.js` and `npx playwright test tests/e2e/foods.spec.js` pass.
Size estimate: 5 files, 220 lines
