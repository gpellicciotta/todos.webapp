## Technical Specifications

### Source
- The Status Tab rules of docs/specs/ui-design.md and the Status wireframes, as T0375 left them.
- Mark completed for a goal of None waits for a later decision; do not build it.

### Rules for Every UI Change
- Follow the Layout and Alignment Rules of docs/specs/visual-style-guide.md.
- Assert top alignment, optical icon edges, and item proximity at 390 and 1280 px with tests/e2e/geometry.js.
- Drive every interaction by pointer and by keyboard; check that popups close when focus leaves.
- Bump the service worker with `node scripts/check-sw-version.mjs --update` when shipped files change.

### Declared Files
- src/js/views/task-editor.js
- src/js/store/tasks.js
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/task-editor.test.js` shows Log one and no stepper on a 3-a-week task, and Mark not done on a done to-do.
- Unit: `tests/unit/task-editor.test.js` finds no Check off previous period button in a new period.
- Integration: `tests/e2e/task-editor.spec.js` logs one from Status and marks a done to-do not done, at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
