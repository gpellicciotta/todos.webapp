## Technical Specifications

### Design Source
- The design is [food-picker-proposal.html](food-picker-proposal.html), accepted by the owner on 2026-12-01.
  It replaces the From food states of foods-proposal.html, whose suggestion list it keeps.
- Open it from a checkout; it links the app stylesheet by relative path, and it is interactive.
- Move its proposed rules into `src/css`, built from semantic tokens; its native datalist stands in for the combobox.
- Update `docs/design/ui-wireframes.html` with this task's screens and states; it keeps no page-level style block.
- This task adds or changes UI, so its review is human (AGENTS.md).
- Screens: Quick log, states From food catalogue and Finding a food; Task editor, state From food catalogue.

### Picker
- One component in a new `src/js/views/food-picker.js` serves both forms, so they behave the same.
- It shows for an amount goal in kcal, ignoring case, while `todos.food-catalogue` is on and a food has units.
- A **From food catalogue** fieldset holds **Food**, a combobox with "Find a food"; **Unit**, a drop-down; **Quantity**, a number.
- The fieldset has no border: a slightly shaded band marks it, with its legend as a small muted heading inside.
  The band bleeds to the form's inline edges, so its fields line up with Amount and Comment below it.
- **[Decided]** Add the semantic token `--color-surface-group` to `src/css/tokens.css`:
  `color-mix(in srgb, var(--color-surface-sunken), var(--color-text) 5%)`, which reads in both themes and both grounds.
  The proposal measures muted text on it at 6.21:1 light and 5.53:1 dark; keep it at AA, and add it to the gallery and guide.
- Food, Unit, and Quantity share one line when the picker is at least 34rem wide.
  Narrower, Food takes the first line, and Unit and Quantity the second; a container query decides.
- Suggestions filter names ignoring case and accents; each shows the name and its units, as the T0337 proposal shows.
- Foods without units never appear.
- Unit options read "{{unit}} · {{kcal}} kcal", defaulting to the first unit; Unit is disabled until a food is chosen.
- Quantity is right-aligned with tabular figures; it defaults to 1 and takes up to three decimals.

### Sum and Add
- The picker changes nothing in Amount or Comment by itself.
- Under the fields, where "Manage foods" was, a polite status line shows the sum, right-aligned: "1.5 × 122 kcal = **183 kcal**".
  Without a food it reads "Choose a food to see its kcal."; with a quantity of 0 or less, "Enter a quantity above 0."
- At its right, a secondary **↓ Add** button, tooltip "Add to Amount and Comment", is disabled until there is a sum.
- Add is exactly as wide as Quantity and sits right under it, both sized by one token, `--width-food-quantity` (6rem).
- **[Decided]** Add adds: the sum is added to Amount, and "{{quantity}} × {{food}} ({{unit}})" becomes a new Comment line.
  A meal of several foods thus builds one entry; a user-typed Amount or Comment is kept and added to.
- After Add, the picker clears to an empty Food and a Quantity of 1, and the focus returns to Food.
- Logging posts a normal log with the amount and the comment only, as today.
- The quick log's "Manage foods" link goes.

### Comment Field
The owner asked that Comment be as high as Amount; this holds in both forms.
- Comment starts one line high, at `--target-min`, the height of Amount.
- It grows with its lines as text is typed or added, and keeps its vertical resize handle.
- Quick log: Amount with its unit and Comment share a line when they fit, Comment taking the rest; narrower, Comment wraps under Amount at full width.
- Task editor: Comment keeps its label-column place, one line high, growing the same way.

### Placement
- Quick log: the picker sits under the title row, above Amount and Comment.
- Task editor: the picker spans the panel's width at the top of the Log form, above the label column of Amount (kcal).
  The label column's field side is too narrow for Unit and Quantity side by side.

### Declared Files
- src/js/views/food-picker.js
- src/js/views/quick-log.js
- src/js/views/task-editor.js
- src/js/views/task-list.js
- src/css/app-components.css
- src/css/tokens.css
- src/demo/visual-style-gallery.html
- docs/specs/visual-style-guide.md
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/food-picker.test.js
- tests/unit/quick-log.test.js
- tests/unit/task-editor.test.js
- tests/e2e/quick-log-food.spec.js
- tests/e2e/task-editor.spec.js
- CHANGELOG.md
- src/service-worker.js

### Tests
- Unit: suggestions filter and skip unitless foods; choosing a food, unit, and quantity shows the sum and leaves Amount and Comment unchanged.
- Unit: Add adds the sum to Amount and a Comment line, keeps typed text, clears the picker, and focuses Food.
- Unit: the picker hides while the setting is off or for a goal in another unit; Comment renders one line high.
- Integration: in quick-log-food.spec.js and task-editor.spec.js, adding 1.5 × 100g baked and 1 × 100g cooked rice, then Log, posts 313 kcal with both lines.
- Integration: at 1280 px the quick log shows Food, Unit, and Quantity on one top-aligned line; at 390 px Unit and Quantity share the second line.
- Integration: Comment's height equals Amount's before any text, at 390 and 1280 px.
- Integration: Add's left and right edges equal Quantity's, at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/food-picker.test.js tests/unit/quick-log.test.js tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/quick-log-food.spec.js tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 14 files, 650 lines
Size note: one shared picker in two forms; building it once for both keeps them identical.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
