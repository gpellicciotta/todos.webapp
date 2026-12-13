## Technical Specifications
This is an owner request from 2026-12-13, after the review of the hiscores web app, which already shows its icon beside its name.
The general rule is on its way into the UI guidelines (dev-guidelines T0202).

### Change
- Show `img/todos-icon.svg` directly before the `#app-title` heading that `renderShell` builds in `layout.js`.
- Show it on every view, and both below and from 64rem, after the nav toggle.
- Reuse the `app__brand-logo` class of the vendored `shell.css`, which sizes a logo to `--space-7`.
- Give the image an empty `alt` and keep it outside the `h1`, so the heading text and accessible name stay the view title.
- Do not make it a link; it is only a mark.
- A long view title still truncates before any top bar button moves, also at 360 px.
- The side bar stays without a logo or app name, as the style guide decided.

### Alignment
- `inbox.spec.js` and `wireframes.spec.js` check that the broadcast banner starts under the title below 64rem.
  The icon now comes first, so line the banner up with the icon instead, and change those checks.
- Center the icon and the title on one line.

### Documentation
- `ui-design.md`: what the top bar holds, and the banner alignment when it names the title.
- `visual-style-guide.md`: "The top bar starts with the `app__nav-toggle` and the route title".
- `ui-wireframes.html` and the gallery specimen of the top bar.

### Declared Files
- `src/js/ui/layout.js`
- `src/css/app-chrome.css`
- `src/service-worker.js`
- `tests/unit/layout.test.js`
- `tests/e2e/shell.spec.js`
- `tests/e2e/inbox.spec.js`
- `tests/e2e/wireframes.spec.js`
- `docs/specs/ui-design.md`
- `docs/specs/visual-style-guide.md`
- `docs/design/ui-wireframes.html`
- `src/demo/visual-style-gallery.html`
- `src/demo/visual-style-gallery.css` (added during execution: the top bar specimen spans its stage)

### Tests
- Unit: `layout.test.js` checks that the icon precedes the heading, has an empty `alt`, and leaves the heading text unchanged.
- Integration: `shell.spec.js` checks at 360, 390, and 1280 px that the icon shows before the title on one center line, and that a long title truncates.
- Integration: `inbox.spec.js` checks the new banner alignment.

Completion check: npx playwright test shell.spec.js inbox.spec.js wireframes.spec.js
Size estimate: 11 files, 120 lines
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
Size note: one small change to the top bar; most files are its tests, documentation, and specimens.
