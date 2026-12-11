## Technical Specifications

### Design
- `renderShell` builds one `.icon-button.app__view-close` (`data-view-close`) with the `close` glyph.
  It sits in `.app__top-actions` between the view actions slot and `.account-menu`.
- `update()` names it from `CLOSE_NAMES`, or `statsCloseName(route)` on Stats, and hides it on primary views.
- Its click calls the shell's `closeView`, so the return target and Escape are unchanged (`app.js` untouched).
- `update()` now returns the `.app__view` itself; the in-view `.utility-close` row and its wrapper are gone.
- **[Decided]** The close button stays visible while a view waits for its first data, so the way out never waits.
- **[Decided]** `.app__view-close[hidden]` hides it explicitly, since `.icon-button` sets `display` with equal specificity.

### Declared Files
- src/js/ui/layout.js
- src/css/app-chrome.css
- src/css/views.css
- src/service-worker.js
- src/demo/visual-style-gallery.html
- docs/specs/ui-design.md
- docs/specs/visual-style-guide.md
- docs/design/ui-wireframes.html
- tests/unit/layout.test.js
- tests/e2e/utility-close.spec.js (added)
- tests/e2e/shell.spec.js
- tests/e2e/stats.spec.js
- tests/e2e/wireframes.spec.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

Size note: 12 counted files and 223 lines; the UI change, its wireframes, specs, and tests cannot merge apart.

### Tests
- Unit: `layout.test.js` checks the top bar close button's place, names, Stats name, and hiding on primary views.
- Integration: `utility-close.spec.js` checks every utility view at 360, 390, and 1280 px by pointer and keyboard.
  - Place before the account button, size and glyph inset, center line, gap, and title-first truncation.
  - Tab order, return targets, focus on the main column, and the button staying put while the view scrolls.

Completion check: npx playwright test tests/e2e/utility-close.spec.js, then the full unit, lint, service worker, and Playwright suites.
