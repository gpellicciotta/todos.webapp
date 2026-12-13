## Technical Specifications

### Request
Asked by the user on 2026-12-10:
- With a food selected in the Food quick editor, focus does not shift to Quantity.
- Editing a food entry should select Quantity; advise whether Food should be read-only.
- All entry editor panels should have an "x" button, to show they can be closed.

### Behavior
- **FQ-1** Choosing a food focuses Quantity and selects its value, by pointer, touch, or keyboard.
- **FQ-2** Choosing a plain kcal amount keeps the focus on Food, since Quantity is disabled.
- **FQ-3** Opening an edit of a food entry focuses and selects Quantity, in quick entry and in Status.
- **FQ-4** Opening an edit of a plain kcal entry focuses and selects Food.
- **FQ-5** Clicking a chosen food selects all of its text, so typing searches for another one.
- **CL-1** An inline entry edit starts with an "Edit entry" heading and a close button.
- **CL-2** The close button, or Escape on it, acts as Cancel and returns focus to that entry's Edit button.
- **CL-3** Closing an inline edit keeps quick entry and the task editor open.
- Quick entry and Add entry already have a close button; they do not change.

### Decision: Food Stays Editable
**[Decided]** Food is not read-only when editing.
- An edit keeps the entry's original time.
- With Food read-only, a wrong food needs Remove and a new entry, which is dated now.
- FQ-3 and FQ-5 remove the cost of an editable field: it is neither in the way nor hard to replace.

### Declared Files
- src/js/views/food-picker.js
- src/js/views/records.js
- src/js/views/quick-log.js
- src/js/views/task-editor.js
- src/service-worker.js
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/food-picker.test.js
- tests/unit/quick-log.test.js
- tests/unit/task-editor.test.js
- tests/e2e/quick-log-food.spec.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: choosing a food, and focusing a picker holding a food or a plain amount (FQ-1, FQ-3 to FQ-5).
- Unit: the close button and Escape cancel only the inline edit, in quick entry and Status (CL-1 to CL-3).
- Integration: at 390 and 1280 px, log a food by keyboard, edit it, and close both inline edits.

Completion check: npx vitest run, npx eslint ., npm run check:sw, and npx playwright test.

Size estimate: 11 files, 220 lines
Size note: one UI feature stays whole; tests, wireframes, and specification make up most files.

### Integration Note
T0426 changes the same CHANGELOG.md, service worker, specification, wireframes, task editor, and tests.
Merge main into the task branch first, then bump the service worker VERSION and rerun its check.
