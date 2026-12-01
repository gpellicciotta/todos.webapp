## Technical Specifications
Behavior comes from the Foods screen section of `docs/specs/ui-design.md` and `docs/specs/foods-format.md` (both from T0327).
The design source is [design.md](../T0327-specify-the-foods-requirements-foods-screen-quick-log/design.md).

### Scope
- `#/foods`: list sorted by name; each row shows the name and a one-line units summary.
- A find field filters by name with `findFoods`, and announces the match count in a polite live region.
- The header holds Add food; T0331 adds Export foods and Import foods there, so leave room for them.
- The empty state reads "No foods yet." with Add food.
- A stored food that fails validation shows a warning badge and opens in the editor for fixing.
- `#/foods/new` and `#/foods/{{food-id}}` open the food editor panel, reusing the editor panel of the list editor.
  - Fields: Name, Info URL, and a units table of Name, kcal, and Description.
  - Add unit appends a row; Remove deletes a row, refused for the last unit.
  - Save validates with `validateFood`, shows errors per field, and focuses the first error.
  - A duplicate name reads "A food named {{name}} already exists." with a link to that food.
  - Delete (danger) deletes, closes the editor, and shows an Undo toast "Deleted {{name}}." that calls `restoreFood`.
  - Cancel and Escape close without a change.
- An unknown food ID reads "That food was not found." and closes the editor.
- The list redraws on `onFoodsChange`, so downloads from another device appear without a reload.
- The user menu gains Foods between Recycle bin and Settings, marked current on `#/foods` routes.
- Styles reuse the design tokens and components; no new colors.

### Declared Files
- src/js/views/foods.js
- src/js/ui/router.js
- src/js/app.js
- src/js/ui/user-menu.js
- src/css/views.css
- tests/unit/foods-view.test.js
- tests/unit/router.test.js
- tests/e2e/foods.spec.js

Size estimate: 8 files, 700 lines; 5 counted files and about 200 counted lines, since 3 files are new.

### Tests
- Unit: `parseRoute` and `formatRoute` handle `#/foods`, `#/foods/new`, and `#/foods/{{food-id}}`.
- Unit: The view lists foods by name, filters with find, and shows the empty state without foods.
- Unit: The editor refuses an empty name, a duplicate name, a negative kcal, and removing the last unit.
- Unit: Delete then Undo restores the food under the same ID.
- Unit: The user menu shows Foods between Recycle bin and Settings.
- Integration: `foods.spec.js` opens Foods from the user menu, adds a food with two units, edits it, finds it, deletes it, and undoes the delete.

Completion check: `npm test`, `npm run lint`, and `npx playwright test tests/e2e/foods.spec.js` pass, with before and after screenshots linked in the task file.
