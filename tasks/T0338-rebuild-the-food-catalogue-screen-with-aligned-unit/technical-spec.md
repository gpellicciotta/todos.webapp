## Technical Specifications

### Design Source
- The design is [foods-proposal.html](../archived/T0337-add-a-foods-setting-off-by-default-that/foods-proposal.html), approved by the owner on 2026-12-01.
- Open it from a checkout; it links the app stylesheet by relative path.
- Move the rules this task needs from the page's `PROPOSED_CSS` block into `src/css`, built from semantic tokens.
- Update `docs/design/ui-wireframes.html` with this task's screens and states; it keeps no page-level style block.
- This task adds or changes UI, so its review is human (AGENTS.md).
- Screens: Food catalogue, states Foods, No match, Added from search, Menu, and Empty.

### Rows
- Food rows sit in a list like the Lists screen rows; the whole row opens the food's editor, without link underlines.
- Line 1 is the name, medium weight, cut with an ellipsis.
- One line per unit follows, in three columns: kcal, right-aligned with tabular figures and "kcal"; the unit name; the note, muted.
- **[Decided]** The columns have fixed widths, so they line up over every food; long names and notes end in an ellipsis.
- A food without units reads "No units yet".
- The food open in the editor is marked as the current row.
- An invalid stored food keeps its warning badge and stays openable.

### Search or Add
- The add block of the task views holds **Search or add a food** and **+ Add**, at the bottom like the task add bar.
- Typing filters by name, ignoring case and accents; the info line reads "3 foods" or "1 of 3 foods".
- The info line uses the add bar's `info-line`, so its text lines up with the text in the field.
- With no match, the list area reads 'No food matches "{{text}}".' and "Press Add to create it."
- Add or Enter creates a food with the typed name and no units, then opens its editor; the field clears.
- A name that matches an existing food, ignoring case and accents, opens that food instead of creating one.
- Shift+Enter and Alt+Enter follow the task add bar's rules (`VO-3`).

### Menu and Empty State
- The top bar's three-dot button, labeled "Food catalogue actions", holds Export foods and Import foods, on every width.
- The header and main-view button groups go; Add food goes.
- The empty state shows the food icon, "No foods yet.", and "Type a food below and press Add, or import foods from the menu."

### Format
- `units` holds 0 to 20 units instead of 1 to 20, in `foods-format.md`, `core/foods.js`, and the foods file import.
- Foods without units stay out of the food picker; T0340 covers that.

### Declared Files
- src/js/views/foods.js
- src/js/core/foods.js
- src/js/core/foods-file.js
- src/css/views.css
- docs/specs/foods-format.md
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/foods-view.test.js
- tests/unit/foods.test.js
- tests/e2e/foods.spec.js
- CHANGELOG.md
- src/service-worker.js

### Tests
- Unit: rows show the name and one line per unit with kcal, unit, and note; a food without units reads "No units yet".
- Unit: the search filters and counts; Add creates a unitless food and opens it; a matching name opens the existing food.
- Unit: validation accepts zero units and still refuses 21.
- Integration: in foods.spec.js at 390 and 1280 px, kcal columns line up over two foods, the menu exports, and a no-match search adds the food.

Completion check: `npx vitest run tests/unit/foods-view.test.js tests/unit/foods.test.js` and `npx playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 12 files, 450 lines
Size note: the rows, the add bar, and the zero-unit format meet in one screen; splitting would ship an Add that cannot save.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
