## Technical Specifications

Root cause: each field's error line sits inside that field's own flex item in `.duration-field__parts`.
A long message widens the Minutes item, which wraps onto a new row.

Fix: show the Hours and Minutes error lines under the whole row, in the control column.
Show one line when both fields report the same message.

### Declared Files
- src/js/views/task-editor.js
- src/css/views.css
- tests/e2e/task-editor.spec.js
- docs/specs/visual-style-guide.md
- src/service-worker.js
- scripts/sw-precache-hashes.json

### Tests
- Unit: none (layout only; the unit DOM has no layout, and existing error-text unit tests must still pass)
- Integration: at 390 and 1280 px, an invalid time target keeps Hours, `h`, Minutes, and `min` on one center line, with the error below the row.

Completion check: `npx playwright test tests/e2e/task-editor.spec.js` and `npm test`

Size estimate: 6 files, 80 lines
