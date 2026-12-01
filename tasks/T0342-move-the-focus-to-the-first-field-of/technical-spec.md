## Technical Specifications

### Rule
- An Add, +, or New control moves the focus to the first or most important field of the row, field, or form it adds.
- T0339 records the rule under Accessibility Rules in `docs/specs/visual-style-guide.md` and fixes + Add unit.
- A control that opens a dialog or panel focuses its first field, not the panel title or the close button.
- The add bar keeps its behavior: after an add, the focus stays in the add field for the next entry.
- **[Decided]** This task changes focus only; it adds no UI element, so agent review suffices.

### Audit
- List every Add, +, and New control in `src/js/views/`, including menu items that add something.
- Known candidates, to confirm or fix:
  - Lists: New list opens the list editor; the focus belongs in Name.
  - Task editor: Add to list, adding a date or reminder, and Add a completion.
  - Notes: Add note.
  - Food catalogue: adding a food from Search or add a food opens its editor; the focus belongs in its first empty field.
- Record a table in `validation-proof.md`: view, control, focus target, and whether it already met the rule.

### Changes
- Fix each control that misses its target, with the smallest change in its view module.
- Move the focus after the new element renders, so screen readers announce the field.
- Keep `aria-live` announcements and toasts as they are.

### Declared Files
- src/js/views/lists.js
- src/js/views/list-editor.js
- src/js/views/task-editor.js
- src/js/views/notes.js
- src/js/views/foods.js
- docs/specs/ui-design.md
- tests/unit/{{view}}.test.js for each fixed view
- tests/e2e/{{view}}.spec.js for each fixed view
- CHANGELOG.md
- src/service-worker.js

### Tests
- Unit: for each fixed control, activating it leaves `document.activeElement` on the expected field.
- Integration: one browser spec per fixed view asserts the focus target at 390 and 1280 px.
- Regression: the existing add bar specs still find the focus in the add field after an add.

Completion check: `npx vitest run` and `npx playwright test` for each fixed view's unit and browser specs pass.
Size estimate: 10 files, 200 lines
Size note: one focus call per fixed control, plus one test per control.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
