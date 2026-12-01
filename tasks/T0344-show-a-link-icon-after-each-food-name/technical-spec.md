## Technical Specifications

### Icon
- Add a `link` symbol to the app sprite, `src/img/icons.svg`: a chain link in the sprite's stroke style.
- Add it to the visual style gallery's icon set and to the Icons section of `docs/specs/visual-style-guide.md`.

### Food Rows
- A food with an info link shows the link icon at the top right of its row, the food card.
  The owner changed this on 2026-12-01, reviewing round 1: the icon no longer follows the name.
- The icon is smaller than other row icons: `--icon-sm` instead of `--icon-md`.
- Its glyph's right edge lines up with the row's content edge, the right end of the unit lines' column area.
  Its glyph's top lines up with the name's first text line, per the Layout and Alignment Rules.
- The icon is its own `<a>`, a sibling of the row's open link, never nested in it.
- It opens the info link in a new tab, with `rel="noopener noreferrer"`.
- Its tooltip shows the address: "Open {{url}}", wrapping within the tooltip's maximum width.
- Its accessible name is "Open the info link of {{name}}"; the address is its description.
- **[Decided]** It is a muted, borderless icon link with a 44 px target, grown with `::after` so the name line keeps its height.
- Clicking it opens no editor; clicking the rest of the row still opens the food editor.
- It is reachable by Tab, between the row's open link and its next control, with the usual focus glow.
- A food without an info link shows nothing there; a long name ellipsizes before the icon's column, which stays visible.
- Follow the Layout and Alignment Rules; assert with `tests/e2e/geometry.js` at 390 and 1280 px.
- This task adds UI, so its review is human (AGENTS.md).
- Screens: Food catalogue, state List, with one food showing the icon; update `docs/design/ui-wireframes.html`.

### Tooltips Never Break Words
The owner set this rule on 2026-12-01, reviewing round 1; AGENTS.md records it.
- Every app tooltip wraps only between words; it never breaks inside a word or a link.
- A word or link too long for the widest tooltip shows its start and ends in an ellipsis (…).
- The vendored `tooltip.css` sets `overflow-wrap: anywhere`; override it for every `.tooltip` in `src/css/app-components.css`:
  `overflow-wrap: normal; word-break: normal; overflow: hidden; text-overflow: ellipsis;`.
  Chromium then ends each overflowing line in an ellipsis, as a probe on 2026-12-01 showed.
- **[Decided]** The info link's tooltip may grow to `min(40ch, 100vw - 2 × --space-4)`, so most addresses fit on one line.
- Add the rule to the tooltip entry of `docs/specs/visual-style-guide.md`.

The owner asked on 2026-12-01 for a check mark when an entered info link works, while broken links stay allowed.
- After a valid Info link saves, the editor probes it once and shows the result in the field's status line.
- Reachable: a `check` icon and "Link works", in the success color, announced politely.
- Unreachable: muted text "Could not reach this link. It is saved anyway."; never an error, and the link stays saved.
- **[Decided]** The probe is `fetch(url, { mode: 'no-cors', credentials: 'omit', cache: 'no-store' })` with an 8-second timeout.
  A browser cannot read cross-origin status codes, so "works" means the host answered; a 404 page still counts.
  Record this limit in `docs/specs/ui-design.md`.
- Offline, or while the probe runs, the status line shows nothing; a new value cancels the previous probe.
- Opening an existing food probes nothing; only an edited link is checked.
- The service worker passes the probe through, uncached.

### Declared Files
- src/img/icons.svg
- src/js/views/foods.js
- src/css/views.css
- src/css/app-components.css
- src/demo/visual-style-gallery.html
- docs/specs/visual-style-guide.md
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/foods-view.test.js
- tests/e2e/foods.spec.js
- CHANGELOG.md
- src/service-worker.js

### Tests
- Unit: a food with an info link renders the icon link with its href, target, rel, and name; one without renders none.
- Unit: the icon link is not inside the row's open link.
- Integration: in foods.spec.js at 390 and 1280 px, the icon is `--icon-sm` wide, its glyph's top matches the name's text top.
  Its right edge matches the row's content edge, whatever the name's length.
- Integration: clicking the icon opens a new page with the info link and leaves the editor closed.
- Unit: the tooltip text holds the address.
- Integration: at 390 px, a tooltip with "Open https://example.com/a/very/long/path/to/a/food/page" shows no line break inside the address.
  Its address line ends in an ellipsis, and a plain tooltip such as "Remove this entry" wraps only at spaces.
- Unit: a resolving probe shows "Link works"; a rejecting or timed-out probe shows the saved-anyway text and keeps the link stored.
- Unit: a second edit aborts the first probe, and offline shows no result.
- Integration: in foods.spec.js, with routes faking a reachable and an unreachable host, the editor shows each result.

Completion check: `npx vitest run tests/unit/foods-view.test.js` and `npx playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 11 files, 300 lines
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
