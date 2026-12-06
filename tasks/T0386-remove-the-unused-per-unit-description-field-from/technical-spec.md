## Technical Specifications

### Declared Files
- docs/specs/foods-format.md
- tests/unit/foods-file.test.js
- tests/unit/foods.test.js
- src/js/views/foods.js
- tests/e2e/foods.spec.js
- docs/specs/ui-design.md
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

List the food store or file module here too once found; search for `description` in the food code first.

### Decision
- **[Decided]** The Foods screen shows `description` as a unit "Note"; remove that column and field too.
  The owner's 2026-12-04 backup holds 369 units and none carries a note, so no data is lost.

### Tests
- Unit: `tests/unit/foods-file.test.js` exports units without `description` and imports a file whose units carry it.
- Unit: `tests/unit/foods.test.js` saves and loads a food without the field.
- Integration: `tests/e2e/foods.spec.js` finds no Note column in the catalogue and no Note field in the unit editor.

Completion check: `npx vitest run tests/unit/foods-file.test.js tests/unit/foods.test.js` passes.
