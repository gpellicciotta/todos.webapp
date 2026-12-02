## Technical Specifications

### Background
- T0348 makes `[List name]` in the add field name a list.
- The user asked on 2026-12-02 for list name completion once an unescaped `[` is typed.
- The food picker in [food-picker.js](../../../../src/js/views/food-picker.js) already has a combobox with suggestions.
  Reuse its ARIA pattern and look; do not change the food picker itself.
- [add-bar.js](../../../../src/js/views/add-bar.js) receives lists through `setLists` and handles Enter and Escape at line 184.

### When Suggestions Open
- The query group is the last `[` before the caret, when:
  - no `\` directly precedes it, and
  - no unescaped `]` lies between it and the caret.
- The query is the text between that `[` and the caret, with `\]` read as `]`.
- Suggestions open on input and on caret moves (`selectionchange` or `keyup` and `click`) while a query group exists.
- An empty query, right after `[`, shows all candidates.
- A viewer of a shared list (read-only bar) never sees suggestions.

### Candidates and Order
- Candidates are the lists the parser accepts: `can(listRole(list), 'add-to-list')`.
- Match with the T0348 key: `foldText`, whitespace collapsed, punctuation kept.
- A list matches when its key contains the query key.
- Order: names starting with the query first, then other matches; list order within each group.
- Show at most 8 options, without scrolling; typing more narrows the rest.
- No match hides the suggestions; it shows no empty-state row.
- **[Decided]** In a list view, the current list is still offered, for consistency with All tasks.

### Choosing
- Choosing replaces the text from the `[` to the caret with `[{{name}}]`.
- When the current group has a closing unescaped `]` before the next `[`, replace through that closing bracket.
- Escape any `]` in the name as `\]`.
- Add one space after the `]` unless a space already follows; put the caret after that space.
- Then close the suggestions, update the preview, and report the search text as typing does.
- Focus stays in the field.

### Keyboard
- ArrowDown and ArrowUp move the active option, wrapping; none is active when the list opens.
- Enter or Tab with an active option chooses it and does nothing else.
- Enter without an active option keeps today's behavior: add or search.
- Escape with suggestions open closes them, keeps the text, and stops propagation.
- Escape with suggestions closed keeps today's behavior and clears the field.
- Shift+Enter and Alt+Enter keep adding the task, even with suggestions open.

### Pointer and Touch
- `pointerdown` on an option prevents default, so the field keeps focus.
- A click or tap chooses, closes the list, and keeps focus in the field.
- Suggestions close when focus leaves the field and the list.
- Verify a tap at 390 px with `hasTouch`, as T0340 found a list that stayed open after a pointer choice.

### Accessibility
- The input gets `role="combobox"`, `aria-autocomplete="list"`, `aria-controls`, and `aria-expanded`.
- The list is a `role="listbox"`; each option is a `role="option"` with an `id` and `aria-selected`.
- The active option is announced through `aria-activedescendant` on the input.
- Keep the existing `aria-describedby` for the counter and preview.

### Look and Layout
- **[Decided]** The list opens directly above the input, left-aligned with it, and as wide as the input.
  The add bar sits at the viewport bottom at 390 and 1280 px, so a list below it would be clipped.
  Options keep their order top to bottom; ArrowDown still moves down the list.
- It sits above the task list and the add hint (z-index), and does not move the layout.
- Match the food picker options: surface ground, border, `--space-2` padding, sunken hover and active rows.
- Share those rules by extending their selectors in [app-components.css](../../../../src/css/app-components.css).
- Each option shows the list name on one line; a name too long ends in an ellipsis (…).
- Follow the [Layout and Alignment Rules](../../../../docs/specs/visual-style-guide.md#layout-and-alignment-rules).
- Assert with [geometry.js](../../../../tests/e2e/geometry.js) at 390 and 1280 px:
  - the list's left edge aligns with the input's left edge;
  - the list's bottom touches the input's top, and the whole list lies inside the viewport;
  - option text aligns left with the input text.

### Documentation
- [ui-design.md](../../../../docs/specs/ui-design.md) Search and Add: describe opening, choosing, keys, and closing.
- [ui-wireframes.html](../../../../docs/design/ui-wireframes.html) All tasks: add a state with suggestions open after `Fix bug [de`.
- [visual-style-gallery.html](../../../../src/demo/visual-style-gallery.html): add an add-bar specimen with open suggestions.
- [getting-started.md](../../../../docs/tutorial/getting-started.md) step 2 and [faq.md](../../../../docs/tutorial/faq.md):
  add "Type `[` to pick a list from its name."

### Declared Files
- src/js/core/quick-add.js
- src/js/views/add-bar.js
- src/css/app-components.css
- src/demo/visual-style-gallery.html
- docs/design/ui-wireframes.html
- docs/specs/ui-design.md
- docs/tutorial/getting-started.md
- docs/tutorial/faq.md
- tests/unit/quick-add.test.js
- tests/unit/add-bar.test.js
- tests/e2e/add-bar-lists.spec.js (new)

Size estimate: 10 files, 330 lines

Size note: one feature on the add bar; spec, wireframe, gallery, and tutorial must change with it per AGENTS.md and the UI guidelines.

### Tests
- Unit: `quick-add.test.js` covers an exported `listQueryAt(text, caret)` helper.
  - `Fix [de` at the end → query `de`, start 4.
  - `Fix \[de` → none. `Fix [Home] x` after `]` → none. `[a\]b` → query `a]b`.
  - The caret inside `[Ho|me]` → query `Ho`.
- Unit: `add-bar.test.js` covers suggestions with lists "Dev & AI", "Design", "Home", and a read-only "Shared".
  - `[` shows the three addable lists; `[de` shows "Design", then "Dev & AI"; `\[de` shows none.
  - ArrowDown then Enter completes `Fix [de` to `Fix [Design] ` and does not call `onAdd`.
  - Tab chooses; Escape closes and keeps the text; a second Escape clears the field.
  - Choosing before an existing `]` leaves one `]`; a name with `]` inserts `\]`.
  - A viewer bar never opens suggestions.
- Integration: `add-bar-lists.spec.js`, at 390 px with touch and at 1280 px:
  - Create "Dev & AI" and "Home"; type `Fix bug [dev`; tap or click "Dev & AI".
  - Expect `Fix bug [Dev & AI] `, the list closed, focus in the field, and the preview "List: Dev & AI".
  - Press Add and find the task in "Dev & AI".
  - Repeat by keyboard with ArrowDown and Enter; check Escape keeps the text.
  - Assert the geometry above and no console errors.

Completion check: `npm test`, `npm run test:e2e -- tests/e2e/add-bar-lists.spec.js tests/e2e/all-tasks.spec.js`, and `npm run lint` all pass.
