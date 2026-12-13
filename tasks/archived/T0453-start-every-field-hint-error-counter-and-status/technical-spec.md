## Technical Specifications

### Background
On 2026-12-12 the owner reviewed T0449 and stated the rule:
"All text that relates to an editable field should start at the same position as the text in the field."
They had made the same remark earlier about hint texts.

The vendored design system already applies it, but only inside a `.field` wrapper.
In `src/vendor/design/css/components/field.css`:
- `.field` sets `--_field-text-inset: calc(var(--space-3) + var(--border-width))`.
- `.field > :is(.field__hint, .field__counter, .field__status, .field__error)` gets `padding-inline: var(--_field-text-inset)`.

Message lines outside a `.field` wrapper get no inset.
T0449 measured a unit error 13 px left of its field text at 390 and 1280 px.
T0449 fixes the food unit rows itself; this task covers every other surface.

### Rule to add
Add to `## Layout and Alignment Rules` in `docs/specs/visual-style-guide.md`, in the guide's style:
- Start every hint, error, counter, and status line of an editable field where the text inside the field starts.
- Inset end-aligned numeric fields' messages by the same amount on the end side.
- Put such lines in a `.field` wrapper, or inset them with `--_field-text-inset`; never with a new magic number.

### Surfaces to audit
Message lines created outside `.field` today, found by `rg "'field__(error|hint|counter|status)'" src/js`:
- `src/js/views/foods.js`: the import dialog error (line ~114), the Name and Info link status and error lines (~373, ~380).
- `src/js/views/import-dialog.js`: the file hint, error, and no-settings hint (~162, ~164, ~191).
- `src/js/views/list-editor.js`: the description counter (~147).
- `src/js/views/settings.js`: the daily digest time and time zone hints and errors (~513–535), and the error at ~815.
- `src/js/views/task-editor.js`: the goal error (~970) and the save error (~1512).

For each, measure in the browser whether its text starts within 1 px of its field's text.
Fix only the misaligned ones. Skip a line that relates to no single editable field, and note why in the Execution Log.
Skip food unit rows; T0449 owns them.
Skip the `.duration-field` error, which spans the hours and minutes pair, unless it is misaligned with the hours text.

### Geometry helper
Add to [geometry.js](../../../../tests/e2e/geometry.js):
- `textStartBox(locator)`: the bounding box of the element's text, from a DOM `Range` over its contents.
- `controlTextStart(locator)`: the control's left edge plus its left border and left padding.
- `expectTextStartAligned(message, control, { tolerance = 1 })`, asserting the two starts within tolerance, with a clear message.
Keep the pure comparison in an exported `assertTextStartAligned(messageStart, controlStart, options)` for a unit test.

### Declared Files
- docs/specs/visual-style-guide.md
- tests/e2e/geometry.js
- src/css/views.css
- src/js/views/settings.js
- src/js/views/import-dialog.js
- tests/e2e/settings.spec.js
- tests/e2e/task-editor.spec.js
- tests/e2e/lists.spec.js

New test files (not counted): `tests/unit/geometry.test.js` if absent.
Fixes may land in CSS alone; touch the view modules only to add a missing `.field` wrapper.
If the audit finds more surfaces than listed, log each and recount against the size lines.

Actual files, logged at execution: the audit moved the fixes to other files than declared.
- src/css/tokens.css, src/css/app-components.css, src/service-worker.js, tests/unit/geometry.test.js, tests/e2e/list.spec.js
- Not touched: src/js/views/settings.js, src/js/views/import-dialog.js, tests/e2e/settings.spec.js, tests/e2e/lists.spec.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `assertTextStartAligned` passes within 1 px and throws a message naming both x positions beyond it.
- Integration: for each fixed surface, a browser test shows its message and asserts `expectTextStartAligned` at 390 and 1280 px.

Completion check: `npx eslint .`, `npx vitest run`, and `npx playwright test tests/e2e/settings.spec.js tests/e2e/task-editor.spec.js tests/e2e/lists.spec.js tests/e2e/foods.spec.js` pass.

Size estimate: 8 files, 260 lines
