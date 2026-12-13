### Behavior
- Skeletons replace the spinner for held views and editor panels, as T0433 specifies.
- They appear after the existing 300 ms delay; faster screens never show them.
- They never show empty-state text, banners, or entries.
- A visually hidden "Loading…" status stays for screen readers.
- Placeholders pulse, and stay still under `prefers-reduced-motion`.
- Follow T0433's approved decision: an app-local `.skeleton` component in app CSS, not in `src/vendor/`.
  The vendored `.loading` skeletons stay static, so they do not fit a pulse.
- The shared indicator is `loadingIndicator` in `src/js/ui/dom.js`.

### Declared Files
- src/js/ui/dom.js
- src/js/ui/layout.js
- src/js/views/editor-panel.js
- src/js/views/recycle-bin.js
- src/js/views/stats.js
- docs/design/ui-wireframes.html
- tests/e2e/wireframes.spec.js
- src/css/app-chrome.css
- src/css/tokens.css
- src/index.html
- src/js/ui/skeleton.js
- src/service-worker.js
- tests/unit/layout.test.js
- tests/unit/task-editor.test.js
- tests/e2e/shell.spec.js
- tests/e2e/task-editor.spec.js
- docs/specs/ui-design.md

### Tests
- Unit: the skeleton and hidden status appear at 300 ms, not earlier, and go on reveal or discard.
- Integration: with delayed reads, a view and the task editor show skeletons and no empty-state text.
- Integration: skeleton alignment at 390 and 1280 px asserted with `tests/e2e/geometry.js`.
- Integration: under reduced motion the placeholders do not animate.

Completion check: the affected unit tests and the shell and task editor end-to-end scenarios pass.
Size estimate: 10 files, 220 lines
Size note: one shared indicator serves views and panels; splitting would leave two loading styles.
Size note: measured 17 counted files and 897 lines after round 1 rework, below the large line; the heads of Stats and the Recycle bin added 4 files.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
