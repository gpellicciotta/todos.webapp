## Technical Specifications

### Declared Files
- docs/specs/foods-format.md
- tests/unit/foods-file.test.js
- tests/unit/foods.test.js
- src/js/views/foods.js
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

List the food store or file module here too once found; search for `description` in the food code first.

### Tests
- Unit: `tests/unit/foods-file.test.js` exports units without `description` and imports a file whose units carry it.
- Unit: `tests/unit/foods.test.js` saves and loads a food without the field.
- Integration test: none (the catalogue screen does not show the field; the unit tests cover the file paths).

Completion check: `npx vitest run tests/unit/foods-file.test.js tests/unit/foods.test.js` passes.
