## Technical Specifications
Root cause: 150 ms after typing pauses, `onSearch` sets the search text and `list.js` renders again.
Each render calls `addBar.setViewer(viewer)`, which closes the suggestions and the due picker even when the role did not change.
All tasks never calls `setViewer`, so its popup stays open, and the existing browser tests covered only that view.

Fix: `setViewer` returns early when the role did not change. A change of role still closes both popups.

### Declared Files
- src/js/views/add-bar.js
- tests/unit/add-bar.test.js
- tests/e2e/add-bar-lists.spec.js
- docs/specs/ui-design.md

### Tests
- Unit: `setViewer` with an unchanged role keeps the suggestions, the active option, and the due picker; a changed role closes them.
- Integration: in a list view at 390 and 1280 px, typed `[due:`, `[repeat:`, and `[` plus a list name keep their popup after the search ran, and a click or tap on a suggestion writes it.

Completion check: npx playwright test tests/e2e/add-bar-lists.spec.js
Size estimate: 4 files, 100 lines
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json, src/service-worker.js
