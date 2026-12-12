## Technical Specifications

### Decision
- On 2026-12-12 the owner accepted T0443 technically but chose one draft for all of Task Configuration.
- Goal, Recurrence, and the Time window are coupled: the goal hint and window note depend on the recurrence.
- Form Commit Rule 2, as reworded by T0448, prefers one `Save` and `Cancel` pair for a whole form.

### Decided Behavior
- The draft covers every Configuration field: Description, Lists, Goal, Time target, Recurrence, Starts, Due date and time, and Overdue.
- Nothing writes to the store until `Save`; `Cancel` restores every field to the stored values.
- The pair sits in a bar fixed to the bottom of the editor panel, shown only while the draft has changes.
  - `Cancel` is secondary and comes first; `Save` is primary.
  - The bar stays visible while the Configuration tab scrolls, at 390 and 1280 px.
  - The bar's right edge aligns with the fields' right edge, per the Layout and Alignment Rules.
- Enter in a single-line field saves the draft; Enter in a multi-line Description adds a line.
- Escape in a changed field restores that field to its on-focus value (`field-restore.js`, T0442).
- Escape elsewhere with changes asks "Discard changes?"; with no changes, it closes the panel as today.
- Switching to Status, Notes, or History keeps the draft; the bar shows on Configuration only.
- Closing the panel with changes asks "Discard changes?"; Keep editing keeps the draft.
- After `Save`, focus returns to the control that was focused before, or to the first Configuration field.
- The goal line and the Time window note describe the draft values, not the stored ones.
- Delete task and the other Danger zone actions stay immediate, through the bin with Undo.
- The task header title shows the stored description until `Save`.
- A save failure keeps the draft and shows the error near the bar.

### What to Replace
- `draftGroup`, `goalGroup`, and `recurrenceGroup` in `src/js/views/task-editor.js`, and their per-section buttons.
- Per-field saves on change, blur, or focusout for Description, Lists, Starts, Due date, and Overdue.
- The editor's `hasChanges` reports the single draft, together with the note thread and entry forms.

### Declared Files
- src/js/views/task-editor.js
- src/js/views/editor-panel.js
- src/css/views.css
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html

Mechanical command: `node scripts/check-sw-version.mjs --update` after bumping `VERSION` in `src/service-worker.js`.
Mechanical files: scripts/sw-precache-hashes.json, src/service-worker.js

### Tests
- Unit: changing Description, a list chip, Goal, and Recurrence writes nothing until `Save`, then writes all of them.
- Unit: `Cancel` restores every field; the bar hides when the draft matches the stored values again.
- Unit: Escape in a changed field restores only that field; Escape elsewhere with changes asks first.
- Unit: switching tabs keeps the draft; closing with changes asks "Discard changes?".
- Unit: hints describe the draft; Delete task stays immediate with Undo.
- Integration: at 390 and 1280 px, edit Goal and Recurrence, scroll, and see the fixed bar with aligned buttons.
- Integration: `Save` persists across a reload; `Cancel` leaves the stored task unchanged.
- Integration: geometry checks with `geometry.js` for top alignment, right edges, and proximity of the bar.

Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.

Size estimate: 7 files, 700 lines
