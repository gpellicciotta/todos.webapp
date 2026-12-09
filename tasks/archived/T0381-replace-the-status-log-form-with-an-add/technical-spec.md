## Technical Specifications

### Source
- The Status Tab and entry form rules of docs/specs/ui-design.md and the Status wireframes, as T0375 left them.
- After Add entry, move the focus to the box's first field.
- An entry dated in a past period goes through the store change of T0376.

### Rules for Every UI Change
- Follow the Layout and Alignment Rules of docs/specs/visual-style-guide.md.
- Assert top alignment, optical icon edges, and item proximity at 390 and 1280 px with tests/e2e/geometry.js.
- Drive every interaction by pointer and by keyboard; check that popups close when focus leaves.
- Bump the service worker with `node scripts/check-sw-version.mjs --update` when shipped files change.

### Declared Files
- src/js/views/task-editor.js
- src/js/views/entry-form.js
- src/css/views.css
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/task-editor.test.js` adds an entry on a past day and sees it in that period.
- Unit: `tests/unit/task-editor.test.js` logs 2 h with "Counts as done" off and keeps the to-do open.
- Unit: `tests/unit/task-editor.test.js` accepts a comment-only entry on an Amount task.
- Integration: `tests/e2e/task-editor.spec.js` adds an entry on last week from Status at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
