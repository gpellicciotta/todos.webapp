## Technical Specifications

### Design Source
- The design is [foods-proposal.html](../T0337-add-a-foods-setting-off-by-default-that/foods-proposal.html), approved by the owner on 2026-12-01.
- Open it from a checkout; it links the app stylesheet by relative path.
- Move the rules this task needs from the page's `PROPOSED_CSS` block into `src/css`, built from semantic tokens.
- Update `docs/design/ui-wireframes.html` with this task's screens and states; it keeps no page-level style block.
- This task adds or changes UI, so its review is human (AGENTS.md).
- Screens: Food catalogue, states Editor, Unit removed, and Added from search; List editor, state Local.

### Shared Label Column
- Generalize the task editor's label column into one class that the task, list, and food editors share.
- Labels sit left and fields right; fields in one group keep `--space-3` between them.
- **[Decided]** The list editor's Name and Description move into it, which the list editor lacks today.

### Food Fields
- Section one holds **Name** and **Info link**, the renamed Info URL, with "Optional" as its placeholder.
- Each valid change saves at once, as the list editor saves; an invalid value shows its error and is not saved.
- A duplicate name reads "A food named {{name}} already exists." with a link to that food, and is not saved.

### Units
- Section two is headed **Units**, with a quiet **+ Add unit** button at the right of the heading.
- One set of column headings, Unit, kcal, and Note, sits over one row per unit.
- A row holds the unit name, the kcal with right-aligned tabular figures, the note with "Note (optional)", and an × button.
- **[Decided]** "Description" is shown as **Note**; the stored field keeps its name `description`.
- The × button has the tooltip and label "Remove {{unit}}"; removing shows "Removed unit {{unit}}." with **Undo**.
- Undo puts the unit back at its place with its values.
- A food without units shows one empty row and "Add a unit with its kcal to log this food."
- When the units area is narrower than a 20-character note needs, each note takes its own line under its unit and kcal,
  with a rule between units; a container query decides, so a wide panel keeps one line per unit.

### Danger Zone
- Section three is the **Danger zone**: "Deleting a food keeps the entries logged from it." above a danger **Delete food**.
- Delete keeps today's settings tombstone and its "Deleted {{name}}." toast with Undo.

### Owner's Review of the Current Editor
The owner reviewed the editor on 2026-12-01 while reviewing T0338; each point is an acceptance check for this task.
- A unit added in the editor shows in its Food catalogue row at once, with no extra step.
- The units area matches the proposal's Units section: heading, + Add unit at its right, column headings, compact rows.
- Delete food sits in a Danger zone, under its note, as in the list and task editors.
- No Save or Cancel button remains; every valid change saves.
- The panel header holds the close × at the top right, like the list and task editors, and the title reads **Food**.
  The current header already has "Close the food editor"; keep it, and test it at 390 and 1280 px.

### Declared Files
- src/js/views/foods.js
- src/js/views/list-editor.js
- src/css/views.css
- docs/specs/ui-design.md
- docs/specs/visual-style-guide.md
- docs/design/ui-wireframes.html
- tests/unit/foods-view.test.js
- tests/unit/list-editor.test.js
- tests/e2e/foods.spec.js
- tests/e2e/list.spec.js
- CHANGELOG.md
- src/service-worker.js

### Tests
- Unit: a valid change saves without a Save button; an invalid or duplicate value shows its error and saves nothing.
- Unit: Add unit appends a row; × removes it with a toast whose Undo restores it in place.
- Unit: the list editor's fields render in the label column.
- Integration: in foods.spec.js at 390 px, notes sit under their units; at a widened panel they share the line.
- Integration: in list.spec.js at 1280 px, the list editor's labels sit left of their fields.
- Integration: in foods.spec.js, adding a unit with its kcal shows it in the food's row without any button press, and the header × closes the editor.

Completion check: `npx vitest run tests/unit/foods-view.test.js tests/unit/list-editor.test.js` and `npx playwright test tests/e2e/foods.spec.js tests/e2e/list.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 12 files, 520 lines
Size note: the save model, the units table, and the shared label column change one editor together.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
