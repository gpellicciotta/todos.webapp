## Technical Specifications

### Design Source
- The design is [foods-proposal.html](../T0337-add-a-foods-setting-off-by-default-that/foods-proposal.html), approved by the owner on 2026-12-01.
- Open it from a checkout; it links the app stylesheet by relative path.
- Move the rules this task needs from the page's `PROPOSED_CSS` block into `src/css`, built from semantic tokens.
- Update `docs/design/ui-wireframes.html` with this task's screens and states; it keeps no page-level style block.
- This task adds or changes UI, so its review is human (AGENTS.md).
- Screens: Settings (Food catalogue on), Food catalogue (any state, for the navigation), and Quick log (From food).

### Setting
- Settings gains a **Food catalogue** section after Reminders, with the switch **Use a food catalogue**, off by default.
- Its hint reads "Shows Foods in the sidebar and the bottom bar. The Food catalogue keeps foods with their kcal per unit. Logging calories can then fill in the amount from a food."
- **[Decided]** The value is the synced setting `todos.food-catalogue`, added to `SYNCED_SETTINGS`, so it follows the account.
- A choice the browser cannot store shows a toast, and the switch turns back, as Make Enter add does.

### Navigation
- While on, the sidebar ends with a **Foods** entry in its own group under the lists, apart from them by a rule.
  It uses a new `food` icon, an apple in the stroke style of the sprite; the proposal's `app-food` symbol is the source.
- **[Decided]** Foods shows no count, as Lists shows none.
- While on, the phone bottom bar shows **Foods** after Tasks and Lists, current on the Food catalogue screen.
- The account menu drops Foods, keeping the connection state, Recycle bin, Settings, and Help.
- The view title stays **Food catalogue**.

### Off
- While off, `#/foods`, `#/foods/new`, and `#/foods/{{food-id}}` redirect to All tasks with `replace`.
- The quick log hides its food picker; stored foods, their sync, and their export stay as they are.
- Turning the setting on or off, here or through sync, updates the open shell at once.

### Requirements
- Add `FOOD-5`: users turn the food catalogue on in Settings; it is off by default and follows the account.
- Reword `FOOD-2` to name the Food catalogue screen.

### Declared Files
- src/js/core/preferences.js
- src/js/views/settings.js
- src/js/ui/layout.js
- src/js/ui/user-menu.js
- src/js/app.js
- src/img/icons.svg
- docs/requirements.md
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/settings.test.js
- tests/unit/layout.test.js
- tests/unit/user-menu.test.js
- tests/e2e/foods.spec.js
- CHANGELOG.md
- src/service-worker.js

### Tests
- Unit: the setting reads off by default, writes as a synced setting, and announces its change.
- Unit: the sidebar and the bottom bar show Foods only while on; the account menu never shows it.
- Unit: Settings shows the switch and its hint, and a failed write turns the switch back with a toast.
- Integration: in foods.spec.js, Foods is absent by default, `#/foods` redirects, and turning the switch on shows Foods in the sidebar at 1280 px and the bottom bar at 390 px.

Completion check: `npx vitest run tests/unit/settings.test.js tests/unit/layout.test.js tests/unit/user-menu.test.js` and `npx playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 15 files, 380 lines
Size note: the setting, its three navigation surfaces, and the route guard must change together, or Foods would vanish without a way back.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
