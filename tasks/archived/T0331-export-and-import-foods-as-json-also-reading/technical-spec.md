## Technical Specifications
The format comes from `docs/specs/foods-format.md` (written by T0327).
The design source is [design.md](../T0327-specify-the-foods-requirements-foods-screen-quick-log/design.md).

### API of `src/js/core/foods-file.js`
- `exportFoods({ now })` returns `{ fileName, text }`: every valid food, sorted by name, pretty-printed JSON.
- `parseFoodsFile(bytes)` returns `{ items, invalid }` or throws a `FoodsFileError` with a user-facing message.
  - Decode as UTF-8; on invalid bytes, decode as windows-1252.
  - Accept `{ "format": "todos-foods", "version": 1, "items": [...] }`.
  - Accept a counters data export: an object with a `food-items` array.
    - Skip items with a non-null `deletion-time`.
    - Map each unit's `value` to `kcal`; drop `id`, times, `visibility`, and `shared-with`.
  - Refuse other shapes and newer versions with a message naming the reason.
  - Validate each item with `validateFood`; collect failures in `invalid` with their name and errors.
- `planFoodsImport(items)` returns `{ add, replace, unchanged }` by comparing `foldText(name)` with stored foods.
- `applyFoodsImport(plan)` writes through `createFood` and `updateFood`; a replaced food keeps its ID.

### Screen Changes
- Export foods and Import foods sit in the Foods header; Import foods also sits in the empty state.
- Import opens a file picker, then a preview dialog counting foods to add, replace, and leave unchanged, and listing invalid ones.
- Import applies only on confirm; a toast says "Imported {{n}} foods."; Cancel and Escape change nothing.
- Export with no foods is disabled.

### Declared Files
- src/js/core/foods-file.js
- src/js/views/foods.js
- src/css/views.css
- tests/unit/foods-file.test.js
- tests/unit/foods-view.test.js
- tests/e2e/foods.spec.js
- tests/fixtures/counters-food-export.json

Size estimate: 7 files, 520 lines; 4 counted files and about 180 counted lines, since 3 files are new.

### Tests
- Unit: Export then parse round-trips every field, including unknown fields.
- Unit: A counters export with 2 live items and 1 deleted item yields 2 items, with `value` mapped to `kcal`.
- Unit: windows-1252 bytes for "Crème" decode correctly.
- Unit: Wrong `format`, version 2, and a bare array are refused with distinct messages.
- Unit: Merge: an existing "aardappelen" is replaced and keeps its ID; a new name is added; nothing is deleted.
- Integration: `foods.spec.js` imports the counters fixture, checks the preview counts, confirms, exports, and re-imports with 0 changes.

Completion check: `npm test`, `npm run lint`, and `npx playwright test tests/e2e/foods.spec.js` pass, with before and after screenshots linked in the task file.
