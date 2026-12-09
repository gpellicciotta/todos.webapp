## Technical Specifications

### Source
- The editing rules of docs/specs/ui-design.md and the Status wireframes, as T0375 left them.
- No edit event exists; Save posts `log` with the original creation time, then `undo-log` of the old entry.
- A food entry: derive food, unit, unit kcal, and quantity from "Food · q × unit" and the amount.
  A food gone from the catalogue keeps its quantity editable; an unparsable entry edits as a plain kcal number and a comment.

### Rules for Every UI Change
- Follow the Layout and Alignment Rules of docs/specs/visual-style-guide.md.
- Assert top alignment, optical icon edges, and item proximity at 390 and 1280 px with tests/e2e/geometry.js.
- Drive every interaction by pointer and by keyboard; check that popups close when focus leaves.
- Bump the service worker with `node scripts/check-sw-version.mjs --update` when shipped files change.

### Declared Files
- src/js/views/entry-form.js
- src/js/views/quick-log.js
- src/js/views/task-editor.js
- src/js/views/food-picker.js
- src/js/store/tasks.js
- tests/unit/task-editor.test.js
- tests/unit/quick-log.test.js
- tests/e2e/task-editor.spec.js
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/quick-log.test.js` edits a run's comment in quick entry and sees one entry, not two.
- Unit: `tests/unit/task-editor.test.js` edits yesterday's food quantity, sees the verdict warning, and saves.
- Unit: `tests/unit/task-editor.test.js` edits a food missing from the catalogue and an old multi-food entry.
- Integration: `tests/e2e/task-editor.spec.js` edits a past entry, undoes the save, and finds the original back, at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/task-editor.test.js tests/unit/quick-log.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
