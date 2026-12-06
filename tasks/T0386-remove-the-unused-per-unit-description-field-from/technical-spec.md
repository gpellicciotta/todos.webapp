## Technical Specifications

### Declared Files
- docs/specs/foods-format.md
- docs/specs/ui-design.md
- docs/specs/visual-style-guide.md
- docs/design/ui-wireframes.html
- src/demo/visual-style-gallery.html
- src/css/views.css
- src/js/core/foods.js
- src/js/core/foods-file.js
- src/js/views/foods.js
- src/service-worker.js
- tests/unit/foods.test.js
- tests/unit/foods-file.test.js
- tests/unit/foods-view.test.js
- tests/e2e/foods.spec.js

Size note: Removing the unit Note UI and description field spans 14 files across store, import/export, Foods view, CSS, gallery, wireframes, specs, and tests; splitting would break tests or service worker hashes mid-flight.

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Decision
- **[Decided]** The Foods screen shows `description` as a unit "Note"; remove that column and field too.
  The owner's 2026-12-04 backup holds 369 units and none carries a note, so no data is lost.

### Tests
- Unit: `tests/unit/foods-file.test.js` exports units without `description` and imports a file whose units carry it.
- Unit: `tests/unit/foods.test.js` saves and loads a food without the field.
- Integration: `tests/e2e/foods.spec.js` finds no Note column in the catalogue and no Note field in the unit editor.

Completion check: `npx vitest run tests/unit/foods-file.test.js tests/unit/foods.test.js` passes.
