## Technical Specifications
The food value, its rules, and the setting name come from `docs/specs/foods-format.md` (written by T0327).
The design source is [design.md](../T0327-specify-the-foods-requirements-foods-screen-quick-log/design.md).

### API of `src/js/core/foods.js`
All functions take an optional `getStorage`, like `preferences.js`, defaulting to `localStorage`.
- `FOOD_PREFIX = 'todos.food.'`.
- `validateFood(value)` returns `{ food }` normalized (trimmed, `null` for empty optionals) or `{ errors }` keyed by field path.
  - Paths look like `name`, `info-url`, `units`, `units.1.kcal`.
  - Unknown fields are kept.
- `listFoods()` returns `{ id, food, errors }` for every stored food, sorted by name with `localeCompare`.
  - A stored value that fails validation is listed with its `errors`, never thrown.
- `getFood(id)` returns one entry or `null`.
- `findFoods(text)` filters `listFoods()` by name with `foldText` from `list-find.js`.
- `createFood(value)` validates, refuses a duplicate name, writes with a new UUIDv7 ID, and returns `{ id }` or `{ errors }`.
- `updateFood(id, value)` validates, refuses a duplicate name of another food, and writes.
- `deleteFood(id)` removes the setting, leaving the tombstone that settings sync sends, and returns the removed value for undo.
- `restoreFood(id, value)` writes the value back under the same ID.
- `onFoodsChange(listener)` fires on local writes and on downloads that touch `todos.food.*`, and returns an unsubscribe function.
  Build it on `onSettingEdit`, `onSettingsChange`, and `touchesSetting`.
- Duplicate checks compare `foldText(name)`.
- Every write goes through `writePreference` and `removePreference`, so edit times and pending names are recorded.

### Other Changes
- `SYNCED_SETTINGS` in `src/js/core/preferences.js` gains `'todos.food.*'`.
- The cleanup in `sync/settings.js` for `todos.view.list.*` must not touch `todos.food.*`; add a test that proves it.
- If the service worker precache lists modules, add `foods.js` and run `npm run check:sw`.

### Declared Files
- src/js/core/preferences.js
- src/js/core/foods.js
- tests/unit/foods.test.js
- tests/unit/preferences.test.js
- tests/e2e/settings-sync.spec.js
- docs/specs/local-store.md

Size estimate: 6 files, 380 lines.

### Tests
- Unit: `validateFood` accepts the design example and rejects each rule break with the right path.
- Unit: Create, update, delete, and restore round-trip; a duplicate name ignoring case and accents is refused.
- Unit: `listFoods` keeps an invalid stored value with its errors, and sorts by name.
- Unit: `findFoods("aardap")` matches "Aardappelen"; `findFoods("creme")` matches "Crème".
- Unit: `isSyncedSetting('todos.food.0192f1a2-7c3e-7b4a-9d10-5f2e8a1b2c3f')` is true.
- Unit: A write marks the name pending; a delete leaves a pending removal.
- Unit: `onFoodsChange` fires for a local write and a download of `todos.food.*`, not for other settings.
- Integration: In `settings-sync.spec.js`, a food created on one connected device appears on a second after sync.

Completion check: `npm test`, `npm run lint`, and `npx playwright test tests/e2e/settings-sync.spec.js` pass.
