## Technical Specifications

### Source
- The entry form and Quick Log rules of docs/specs/ui-design.md and the Quick entry wireframes, as T0374 left them.
- Build the entry form so Status's Add entry (T0381) and every edit (T0382) can reuse it: a container query at 36rem.
- Food keeps its current picker here; T0379 replaces it with the food parts.

### Rules for Every UI Change
- Follow the Layout and Alignment Rules of docs/specs/visual-style-guide.md.
- Assert top alignment, optical icon edges, and item proximity at 390 and 1280 px with tests/e2e/geometry.js.
- Drive every interaction by pointer and by keyboard; check that popups close when focus leaves.
- Bump the service worker with `node scripts/check-sw-version.mjs --update` when shipped files change.

### Declared Files
- src/js/views/quick-log.js
- src/js/views/entry-form.js (new)
- src/css/app-components.css
- tests/unit/quick-log.test.js
- tests/e2e/quick-log-food.spec.js
- docs/specs/ui-design.md
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
Mechanical command: node scripts/sync-wireframe-icons.mjs
Mechanical files: docs/design/ui-wireframes.html

### Tests
- Unit: `tests/unit/quick-log.test.js` shows Time spent and Comment for Times, the number and Comment for Amount and Reading.
- Unit: `tests/unit/quick-log.test.js` keeps Log disabled until the value is filled in, and closes after Log.
- Unit: `tests/unit/quick-log.test.js` lists the current period's entries with Edit and Remove, and removes one with Undo.
- Integration: `tests/e2e/quick-log-food.spec.js` logs an amount and a time at 390 and 1280 px and checks the two-line layout with geometry.js.

Completion check: `npx vitest run tests/unit/quick-log.test.js` and `npx playwright test tests/e2e/quick-log-food.spec.js` pass.
