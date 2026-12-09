## Technical Specifications

### Source
- The Status Tab rules of docs/specs/ui-design.md and the Status wireframes, as T0375 left them.
- History already reads occurrences from the service and the local stores; reuse that path.
- Removing a past entry uses the store change of T0376.

### Rules for Every UI Change
- Follow the Layout and Alignment Rules of docs/specs/visual-style-guide.md.
- Assert top alignment, optical icon edges, and item proximity at 390 and 1280 px with tests/e2e/geometry.js.
- Drive every interaction by pointer and by keyboard; check that popups close when focus leaves.
- Bump the service worker with `node scripts/check-sw-version.mjs --update` when shipped files change.

### Declared Files
- src/js/views/task-editor.js
- src/js/views/records.js
- src/css/views.css
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js
- docs/specs/ui-design.md
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/task-editor.test.js` moves back two periods and forward again, and shows Today only away from the current one.
- Unit: `tests/unit/task-editor.test.js` shows a past period's verdict and entries, and removes two selected entries with Undo.
- Integration: `tests/e2e/task-editor.spec.js` opens a daily task, goes to yesterday, removes an entry, and sees the verdict change, at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
