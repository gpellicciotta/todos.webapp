## Technical Specifications

### Source
- The Task Row, Quick Log, and Toasts rules of docs/specs/ui-design.md and the Row clicks wireframes, as T0374 left them.
- Until T0378 lands, quick entry keeps its current fields; this task only changes how it opens.

### Rules for Every UI Change
- Follow the Layout and Alignment Rules of docs/specs/visual-style-guide.md.
- Assert top alignment, optical icon edges, and item proximity at 390 and 1280 px with tests/e2e/geometry.js.
- Drive every interaction by pointer and by keyboard; check that popups close when focus leaves.
- Bump the service worker with `node scripts/check-sw-version.mjs --update` when shipped files change.

### Declared Files
- src/js/views/task-list.js
- src/js/views/quick-log.js
- tests/unit/quick-log.test.js
- tests/unit/all-tasks.test.js
- tests/e2e/quick-log-food.spec.js
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/all-tasks.test.js` unchecks a done "at least 1" task on click and restores it on Undo.
- Unit: `tests/unit/quick-log.test.js` opens quick entry on long-press, right-click, and the key, without logging.
- Unit: `tests/unit/quick-log.test.js` opens quick entry on the logged entry from the toast's Details.
- Integration: `tests/e2e/quick-log-food.spec.js` logs a run by click, opens Details, and long-presses a to-do, at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/quick-log.test.js tests/unit/all-tasks.test.js` and `npx playwright test tests/e2e/quick-log-food.spec.js` pass.
