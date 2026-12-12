## Technical Specifications

### Behavior on `#/lists/new`
- The draft shows a secondary `Cancel` before the primary `Create`, styled and placed like the new food draft (T0439).
- `Cancel` drops the draft without asking, closes the panel, and returns focus to the control that opened it.
- Closing the panel or pressing Escape with a changed draft asks "Discard changes?"; an untouched draft closes silently.
- `Create` and Enter in the name field keep creating the list (`LST-1`).
- The buttons' right edge aligns with the fields' right edge; `Cancel` and `Create` are top-aligned.

### Declared Files
- src/js/views/list-editor.js
- tests/unit/list-editor.test.js
- tests/e2e/lists.spec.js
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html

Mechanical command: `node scripts/check-sw-version.mjs --update` after bumping `VERSION` in `src/service-worker.js`.
Mechanical files: scripts/sw-precache-hashes.json, src/service-worker.js

### Tests
- Unit: the draft renders `Cancel` then `Create`; `Cancel` creates nothing and calls the close callback.
- Unit: the editor's `hasChanges` is true only after the draft changes.
- Integration: at 390 and 1280 px, `Cancel` closes without a list; a changed draft's close asks first.
- Integration: geometry checks with `geometry.js` for the button pair against the fields.

Completion check: `npx playwright test tests/e2e/lists.spec.js` and `npx vitest run tests/unit/list-editor.test.js` pass.

Size estimate: 5 files, 120 lines
