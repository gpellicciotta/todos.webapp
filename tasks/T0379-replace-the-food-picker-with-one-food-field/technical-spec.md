## Technical Specifications

### Source
- The food parts rules of docs/specs/ui-design.md and the food wireframes, as T0374 left them.
- The comment format stays "Croissant · 2 × 1 piece"; the amount is the kcal.
- Choosing an option by click must close the list, as by keyboard.

### Rules for Every UI Change
- Follow the Layout and Alignment Rules of docs/specs/visual-style-guide.md.
- Assert top alignment, optical icon edges, and item proximity at 390 and 1280 px with tests/e2e/geometry.js.
- Drive every interaction by pointer and by keyboard; check that popups close when focus leaves.
- Bump the service worker with `node scripts/check-sw-version.mjs --update` when shipped files change.

### Declared Files
- src/js/views/food-picker.js
- src/js/views/quick-log.js
- src/js/views/task-editor.js
- src/css/app-components.css
- tests/unit/food-picker.test.js
- tests/unit/quick-log.test.js
- tests/e2e/quick-log-food.spec.js
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/food-picker.test.js` lists one option per unit for "pota" and offers "250 kcal as a plain amount" for "250".
- Unit: `tests/unit/quick-log.test.js` logs one food with its kcal and comment, then closes.
- Integration: `tests/e2e/quick-log-food.spec.js` picks a food by click and by keyboard, logs it, and logs a plain number, at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/food-picker.test.js tests/unit/quick-log.test.js` and `npx playwright test tests/e2e/quick-log-food.spec.js` pass.
