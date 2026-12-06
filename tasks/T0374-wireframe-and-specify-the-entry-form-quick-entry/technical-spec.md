## Technical Specifications

### Source
- `T0374-wireframe-and-specify-the-entry-form-quick-entry/design/design-notes.md`: the agreed design; read "Intended Usage", "Mental Model", and "UI/UX Proposal".
- `T0374-wireframe-and-specify-the-entry-form-quick-entry/design/proposal.js` and `proposal.css`: the proposal's screens, written with the wireframe page's own helpers.
  `build.py` injects them into `docs/design/ui-wireframes.html`; the notes say how to build and view it.
- `T0374-wireframe-and-specify-the-entry-form-quick-entry/design/shots/`: every proposal state at 390 and 1280 px, light theme.
- This task owns the Row clicks and Quick entry screens of the proposal; T0375 owns Status and History.
- The proposal's data is invented; keep it invented.

### Decisions Taken With the Owner
- **[Decided]** Measure (Times, Time spent, Amount, Reading) decides how users enter; the goal decides only the verdict.
- **[Decided]** A click on a Times task logs one; on a done "at least 1" task it unchecks, with an Undo toast.
- **[Decided]** A click on a Time spent, Amount, kcal, or Reading task opens quick entry.
- **[Decided]** The log toast offers Details and Undo; Details opens quick entry editing the entry just made.
- **[Decided]** Long-press, right-click, or a key on a focused row opens quick entry on a Times task without logging.
  These three ways are enough; Help documents them (T0385). Pick a free key and record it.
- **[Decided]** Quick entry holds only what most entries need:
  - Times: Time spent and Comment; an entry from quick entry always counts.
  - Time spent: hours, minutes, and Comment.
  - Amount and Reading: the number and Comment; Reading prefills and selects the latest value.
  - Food: Food and Quantity, then the kcal sum; no Comment.
- **[Decided]** No Count it box, When control, or Recent chips in quick entry.
- **[Decided]** Log stays disabled until the measure's value is filled in; a Times entry is always valid.
- **[Decided]** The entry is dated now; quick entry closes after Log, for food too, with an Undo toast.
- **[Decided]** Under Log, quick entry lists the current period's entries, titled like "This week · 1 of 3".
  Each row shows time, value, and comment, with Edit and Remove; Edit opens the entry form in place.
  An edit in quick entry offers quick entry's fields and says "Date and Counts as one: in Status".
- **[Decided]** One entry form serves quick entry, Status's Add entry, and every edit (T0375 adds Status's parts).
  - Narrow form (a phone, the editor panel): a number, Time spent, or When shares its line with its label.
    Food and Comment take the full width.
  - Wide form, from 36rem of form width: labels on one line, then fields and buttons on the next.
    Use a container query on the form, not a viewport query.
  - Log, or Cancel and Save, end at the right edge, also when they wrap.
- **[Decided]** Food parts:
  - One Food combobox picks food and unit together: "pota" lists one option per unit, such as "Potatoes, 100g baked · 122 kcal".
  - A plain number in Food offers "250 kcal as a plain amount" and disables Quantity.
  - Quantity, then the sum "1.5 × 122 kcal = 183 kcal"; a plain Log logs that one food.
  - The amount is the kcal; the comment stays the readable text, such as "Croissant · 2 × 1 piece".
  - No Add step, no "From food catalogue" heading or band, and no "Enter logs it" hint.
- **[Decided]** Every food entry should keep its food, unit, unit kcal, and quantity, so it stays editable without the catalogue.
  The service has no field for them yet; specify that, until it has, edits derive them from the comment and the amount.

### Documents to Update
- docs/requirements.md: `TSK-4` (clicks), `TSK-19` if the row changes, `TSK-21` (quick entry and entries), and `FOOD-3`.
  Add requirements for the entry form and food parts where no existing one fits.
- docs/specs/ui-design.md: Task Row, Quick Log, Foods, Toasts, Logging Progress, and Accessibility and Input (the key).
- docs/design/ui-wireframes.html: replace the quick log screens with the proposal's Row clicks and Quick entry states.
  Keep one anchor per screen, invented data, and the page's own helpers.

### Declared Files
- docs/design/ui-wireframes.html
- docs/requirements.md
- docs/specs/ui-design.md
- docs/specs/visual-style-guide.md
- tests/unit/wireframes.test.js
- tests/e2e/wireframes.spec.js

Size note: about 650 lines across the spec documents; splitting them would leave the requirements and wireframes inconsistent.

### Tests
- Unit: `tests/unit/wireframes.test.js` finds the row click and quick entry states, no Count it box, and no When control in quick entry.
- Unit: `tests/unit/wireframes.test.js` finds one Food field, Quantity, and the kcal sum in the food state, with no Comment.
- Integration: `tests/e2e/wireframes.spec.js` opens every new state at 390 and 1280 px, light and dark, without console errors or horizontal scroll.
- Integration: `tests/e2e/wireframes.spec.js` checks with geometry.js that Log ends at the form's right edge.

Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
