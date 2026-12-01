## Technical Specifications

### Behavior
- The food editor's unit rows reorder like list rows, per Manual ordering in `docs/specs/visual-style-guide.md`.
- Each unit row gets a gutter handle, the `grip` icon, shown on the hovered, focused, or dragged row.
- Dragging the handle moves the row; a touch hold of 400 ms starts the drag, as in `src/js/views/reorder.js`.
- Alt+Up, Alt+Down, Alt+Home, and Alt+End move the focused row; rows get no move buttons or menu.
- **[Decided]** The handle drags; a press on an input never starts a drag, so typing and selecting text keep working.
- **[Decided]** Reuse `reorder.js` through its options, as the Lists screen does, rather than a second drag module.
- A move saves at once, like every other editor change, and announces "Moved {{unit}} to position {{n}} of {{total}}."
- The focus stays on the moved row's control after a keyboard move.
- An empty new row, not yet saved, does not move.

### Order Everywhere
- The stored `units` order is the order: the Food catalogue row, the quick log, and the task editor's Log form follow it.
- A unit picker defaults to the first unit, so moving a unit to the top makes it the default.

### Layout
- The handle takes a gutter at the row's inline start; the column headings shift with it, so they stay over their fields.
- Below the 20-character container width, the handle stays on the row's first line.
- Follow the Layout and Alignment Rules; assert with `tests/e2e/geometry.js` at 390 and 1280 px.
- This task adds UI, so its review is human (AGENTS.md).
- Screens: Food catalogue, state Editor, with the handle shown on one row; update `docs/design/ui-wireframes.html`.

### Declared Files
- src/js/views/foods.js
- src/js/views/reorder.js
- src/css/views.css
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/foods-view.test.js
- tests/e2e/foods.spec.js
- CHANGELOG.md
- src/service-worker.js

### Tests
- Unit: Alt+Down moves a unit one place and saves; Alt+Home moves it first; the announcement names its new position.
- Unit: an unsaved empty row does not move; a keypress in an input without Alt does nothing.
- Integration: in foods.spec.js at 1280 px, dragging the second unit's handle above the first saves the new order.
- Integration: at 390 px, Alt+Up on the second unit puts it first in the food's catalogue row.

Completion check: `npx vitest run tests/unit/foods-view.test.js` and `npx playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 9 files, 260 lines
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
