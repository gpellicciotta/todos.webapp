## Technical Specifications
- `.menu` and `.popover` set `block-size: auto` in the app stylesheet, since the vendored package must not be edited.
- `max-content` and `min-content` do not help in WebKit 18.2; `auto` does.
- The account menu's `max-block-size` leaves room for the top bar and scrolls beyond it.
- `user-menu.js` replaces the status icon only when the status changes, and inserts Admin Console once.

### Declared Files
- src/css/app-components.css
- src/css/app-chrome.css
- src/js/ui/user-menu.js
- src/service-worker.js
- tests/unit/user-menu.test.js
- tests/e2e/shell.spec.js
- docs/specs/visual-style-guide.md

### Tests
- Unit: opening the menu again moves and replaces no item or icon.
- Integration: Playwright checks 44 px rows, the `auto` height, and that Help stays in reach in a 260 px high window.

Completion check: npx vitest run && npx playwright test tests/e2e/shell.spec.js
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
Size estimate: 7 files, 120 lines
