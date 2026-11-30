## Technical Specifications

### Design Source
- The design is [ui-wireframes-proposal.html](../T0320-head-the-task-editor-with-a-status-icon/ui-wireframes-proposal.html), approved on 2026-11-30.
- See the screens All tasks, List, and Sync log (states Entries, Empty, and Syncing).
- Move the rules this task needs from the page's `PROPOSED_CSS` block into `src/css`, built from semantic tokens.

### Desktop Add Bar
- From 64rem up, the vendored `shell.css` gives the action bar the full width under all columns.
- Override the wide grid areas in `src/css/views.css`, after the shared stylesheet:
  `'top top top' 'sidebar banners panel' 'sidebar main panel' 'sidebar action panel'`.
- The sidebar and the side panel then reach the bottom of the window; the add block fills the main column.
- Leave the vendored files untouched; record the override as a documented deviation in `visual-style-guide.md`.
- Compact layouts keep today's full-width bar above the bottom navigation.

### Sync Log Status Box
- A sunken card heads the Sync log, above the intro, in every state:
  - the sync state with its icon, such as "Synced" or "Syncing…";
  - the last sync time in muted text, such as "Last synced today, 09:59", with the full date in a tooltip;
  - Sync now, a secondary button at the right that wraps under the text on a phone.
- **[Decided]** The button reads "Sync now", the label of the sync popover.
- **[Decided]** The time keeps its clock time; the task editor's date-only rule does not apply here.
- Sync now calls the engine's `syncNow`, as the popover and Settings do.
  While a sync runs, the state reads "Syncing…" and the button is disabled with the same label.
- An error state shows the error text from the engine state instead of "Synced".
- The box is a polite live region, so the state change is announced.

### Declared Files
- src/css/views.css
- src/js/views/sync-log.js
- docs/specs/ui-design.md
- docs/specs/visual-style-guide.md
- docs/design/ui-wireframes.html
- tests/unit/sync-log-view.test.js
- tests/e2e/shell.spec.js
- src/service-worker.js

### Tests
- Unit: the Sync log renders the state, the last sync time with its tooltip, and Sync now, also without entries.
- Unit: Sync now calls `syncNow` once and disables itself until the sync settles.
- Integration: in shell.spec.js at 1280 px, the add bar lies between the sidebar and the side panel, without overlap.
- Integration: wireframes.spec.js passes with the updated screens and no page-level style block.

Completion check: `npx vitest run tests/unit/sync-log-view.test.js` and `npx playwright test tests/e2e/shell.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 7 files, 220 lines
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
Combined task: both changes are small shell-level UI fixes that share one wireframe update and stay under the typical line.
