## Technical Specifications

### Decision
- On 2026-12-12 the owner judged T0439's unit `Cancel` and `Save` pair overkill.
- A unit row can be removed with its `×` button, which offers Undo, and each field is easy to set back.
- So unit edits follow Form Commit Rule 1, as reworded by T0448.

### Behavior in the Existing Food Editor (`#/foods/{{id}}`)
- A unit name or kcal change saves on `change`, as soon as the unit has a name and a valid kcal.
- An invalid unit shows its field error and saves nothing until it is valid, as before T0439.
- Escape in a changed unit field restores its on-focus value through the editor panel's `field-restore.js` (T0442).
  One Escape restores; a second Escape closes the panel.
- Closing the panel never asks "Discard changes?" because of unit fields.
- `Add unit`, drag reorder, and the remove button with its Undo toast keep working as today.
- Focus stays in the field being edited after a save; a redraw must not move it.

### What to Remove from `src/js/views/foods.js`
- The `commitActions('units', ...)` bar, `unitActions`, `saveUnits`, and `cancelUnits`.
- `unitDirty` and its use in Escape handling and in the panel's `hasChanges`.
- Redraw guards that only exist for the pair, such as ignoring events from inputs a redraw removed.
  Keep any guard still needed for save on change.

### Unchanged
- The new food draft (`#/foods/new`): `Cancel` and `Create`, and "Discard changes?" for a changed draft.
- Food `Name` and `Info link`, which already save on change.

### Declared Files
- src/js/views/foods.js
- tests/unit/foods-view.test.js
- tests/e2e/foods.spec.js
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html

Mechanical command: `node scripts/check-sw-version.mjs --update` after bumping `VERSION` in `src/service-worker.js`.
Mechanical files: scripts/sw-precache-hashes.json, src/service-worker.js

### Tests
- Unit: in `foods-view.test.js`, changing a valid unit's kcal saves on change, and no unit `Save` button exists.
- Unit: an invalid unit saves nothing; Escape in a changed unit field restores it without closing.
- Unit: closing the panel after a unit edit does not ask "Discard changes?".
- Unit: the new food draft still writes nothing until `Create`.
- Integration: in `foods.spec.js` at 390 and 1280 px, change kcal, leave the field, reload, and see the new value.
- Integration: one Escape after typing in kcal restores the saved value; the unit row stays aligned per `geometry.js`.

Completion check: `npx playwright test tests/e2e/foods.spec.js` and `npx vitest run tests/unit/foods-view.test.js` pass.

Size estimate: 5 files, 260 lines
