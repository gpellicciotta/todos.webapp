## Technical Specifications

### Design Source
- The Lists wireframes and the Lists Overview and Many Lists rules approved in T0367.
- The decisions taken with the user are listed in T0367's technical specification; this task repeats only what it builds.

### Behavior
- [lists.js](../../../../src/js/views/lists.js) turns `createFindBlock` into the Search or add a list bar.
  - Field label and placeholder: "Search or add a list"; `data-shortcut="add search"`; 100 characters.
  - An Add submit button with the plus icon follows the field, then the Sort button, as in the food bar.
  - `FIND_FROM` and the hiding of the block below 12 lists go; the block always joins the action bar.
  - Match the markup of `findBar` in docs/design/ui-wireframes.html: `.add-block.lists-find > form.add-bar` holding
    the `.add-bar__field`, Add, and Sort, then the info line.
    T0367 already added the views.css rule that keeps this info line below 64rem.
- Add, Shift+Enter, and Alt+Enter create the list through `store.createList({ name })`.
  Enter adds too while `readEnterAdds(getStorage)` is true; otherwise it applies the search at once.
  - After the add, the field and the filter clear and `#/lists/{{list-id}}/edit` opens.
  - The list editor keeps focus on its Name field, per the AGENTS.md focus rule.
  - A rejected create announces the store's message and keeps the text.
- Add is disabled while `store.validateList({ name })` rejects the trimmed text, as `offerCreate` checks today.
  - The info line then names the reason, such as "A list named "Home" exists."
  - A later render drops a stale validation answer, as `renderToken` does today.
- The Create list button and `offerCreate` go; no match shows "No list matches. Add creates it."
- The floating `.fab` link, its `overlays` placement, and the `newList` string go from lists.js.
  - The `#/lists/new` route stays, since other entry points may still open an empty editor.
  - The `.fab` rules stay in app-chrome.css, since T0367 kept the floating button as an unused design-system piece.
- Escape, Down into the rows, the session memory of the text, sorting, Shared only, and Reset keep their behavior.

### Declared Files
- src/js/views/lists.js
- src/css/views.css
- tests/unit/lists.test.js
- tests/unit/lists-many-rows.test.js
- tests/e2e/lists.spec.js
- tests/e2e/lists-find.spec.js
- tests/e2e/shell.spec.js
- docs/specs/ui-design.md
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

Size note: nine files and about 690 lines sit above the typical line; the tests of the old controls must change with them.

### Tests
- Unit: `tests/unit/lists.test.js` shows the bar with zero, one, and 12 lists, and no floating button.
- Unit: `tests/unit/lists.test.js` creates a list on Add and on Shift+Enter, and on Enter only with Make Enter add on.
- Unit: `tests/unit/lists.test.js` disables Add for a taken, blank, or Recycle-bin name, with the info line reason.
- Unit: `tests/unit/lists-many-rows.test.js` keeps filtering and Down into the rows with the renamed field.
- Integration: `tests/e2e/lists.spec.js` types a new name, presses Add, and lands in the editor with focus on Name.
- Integration: `tests/e2e/lists-find.spec.js` filters, sees Add disabled for an existing name, and checks geometry at 390 and 1280 px.
- Integration: `tests/e2e/shell.spec.js` expects no `.fab` in the overlay layer and the bar in the action bar on Lists.

Completion check: `npx vitest run tests/unit/lists.test.js tests/unit/lists-many-rows.test.js` and `npx playwright test tests/e2e/lists.spec.js tests/e2e/lists-find.spec.js tests/e2e/shell.spec.js` pass.
