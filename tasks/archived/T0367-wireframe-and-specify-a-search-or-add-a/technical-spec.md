## Technical Specifications

### Motivation
- Tasks have "Search or add a task" ([add-bar.js](../../../../src/js/views/add-bar.js)).
- Foods have "Search or add a food" ([foods.js](../../../../src/js/views/foods.js)).
- The Lists screen alone uses three controls: a floating plus, a find field from 12 lists, and a Create list button on no match.

### Decisions Taken With the User
- **[Decided]** One "Search or add a list" bar replaces all three controls, so Lists follows the task and food pattern.
- **[Decided]** Enter follows the Make Enter add preference, as in the task and food bars.
  - With the preference on, Enter adds; with it off, Enter only applies the search.
  - Shift+Enter and Alt+Enter always add.
  - Enter no longer opens the first match; Down then Enter opens a row.
- **[Decided]** List names are unique, so the bar has no "Add anyway".
  Add is disabled while a list of the typed name exists, ignoring case, accents, and repeated spaces.

### Behavior to Wireframe and Specify
- The bar shows in the action bar at every list count, also with no lists, in both layouts.
  - It holds the field, the Add button with its plus icon, and the Sort button.
  - The info line with Reset stays as specified in Many Lists.
  - Below 64rem the Add button shows only its plus icon, as the task bar does.
- The field takes 100 characters, the length of a name, and carries `data-shortcut="add search"`.
  The `n` and `/` shortcuts both focus it.
- Typing filters the rows after 150 ms, as today; Escape clears; Down moves into the rows.
- Add creates the list and opens `#/lists/{{list-id}}/edit` with focus on its Name field, as Create list does today.
  It clears the field and the filter.
- Add is disabled whenever the store's validation rejects the name: blank, too long, or taken.
  - A name held by a list in the Recycle bin also counts as taken.
  - The info line says why, for example "A list named "Home" exists."
- No match shows "No list matches. Add creates it." in place of the Create list button.
- The empty screen says how to start, for example "No lists yet. Type a name below and press Add."
- The floating New list button and its overlay placement leave the app.
  The `.fab` style and the gallery's floating button entry may stay as unused design-system pieces; say which in the spec.
- The sidebar's own Find a list field is out of scope and keeps its behavior.

### Documents to Update
- docs/requirements.md: `LST-10` and `LST-11` describe the always-visible bar and Add.
- docs/specs/ui-design.md: the overlay layer line, Lists Overview, and Many Lists.
- docs/specs/visual-style-guide.md: the decision that New list is a floating plus button, and the sidebar creation note.

### Decided During Execution
- **[Decided]** The bar reuses the add bar markup, with Sort inside it after Add, so all three stay on one line.
- **[Decided]** The info line stays below 64rem on Lists, unlike the task add bar, since Lists has no View options panel.
  One rule in views.css keeps it; it stays inert until T0368 gives the app's block the `.add-bar` markup.

### Declared Files
- docs/design/ui-wireframes.html
- docs/specs/ui-design.md
- docs/specs/visual-style-guide.md
- docs/requirements.md
- tests/unit/wireframes.test.js
- tests/e2e/wireframes.spec.js
- src/css/views.css
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/wireframes.test.js` finds the Search or add a list bar and no floating button in the Lists wireframes.
- Integration: `tests/e2e/wireframes.spec.js` opens the three Lists wireframes and checks the bar at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
