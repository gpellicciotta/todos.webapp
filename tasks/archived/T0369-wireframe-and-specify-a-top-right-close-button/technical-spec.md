## Technical Specifications

### Motivation
- Side-panel editors in [editor-panel.js](../../../../src/js/views/editor-panel.js) provide a top-right close button and close on `Escape`.
- Settings, Help, Recycle bin, Inbox, and Sync log have no sidebar or bottom-bar item.
- With a hidden desktop sidebar or after opening from a list on phones, users lack a direct exit.

### Decisions Taken With the User
- **[Decided]** Add a close button to all five non-navigation utility views: Settings, Help, Recycle bin, Inbox, and Sync log.
- **[Decided]** Keep primary navigation views (`All tasks`, `Lists`, single `List`, and `Foods`) without a view close button.
- **[Decided]** Place the close button at the top-right edge inside `.app__view`, not inside `.app__top-bar`.
- **[Decided]** Closing or pressing `Escape` returns to the last visited primary view, defaulting to `#/tasks`.

### Behavior to Wireframe and Specify
- Render a borderless `.icon-button` with the `close` icon at the top-right edge of `.app__view` on all five utility screens.
- Cover the `settings`, `connect`, `help`, `recycle-bin`, `inbox`, and `sync-log` screens in [ui-wireframes.html](../../../../docs/design/ui-wireframes.html).
- Accessible names name each view: `Close Settings`, `Close Help`, `Close the recycle bin`, `Close the inbox`, and `Close the sync log`.
- Omit `title` so the shell's delegated tooltip in [layout.js](../../../../src/js/ui/layout.js) shows the accessible name on hover and focus.
- Align the `--icon-md` glyph optically with the right content edge (`margin-inline-end: calc((var(--icon-md) - var(--target-min)) / 2)`), keeping `--target-min`.
- Top-align (`align-items: start`) any shared header row, or place the button in a compact top-end row above view content.
- Ensure the button never collides with cards, search toolbars, or Inbox's sticky toolbar at `390` and `1280` px.
- Wire wireframe close buttons with `data-wf-go="all-tasks"` so interactive previews return to All tasks.
- Specify the session return target and `Escape` precedence for T0370:
  - Primary views are `tasks` (`#/tasks`), `lists` (`#/lists`), `list` (`#/lists/{{list-id}}`), and `foods` (`#/foods`).
  - Moving between utility views preserves the last remembered primary view; fall back to `#/tasks` when none applies.
  - `Escape` closes the utility view only when no dialog, open menu or popover, inline question, or text field consumes it.

### Documents to Update
- [requirements.md](../../../../docs/requirements.md): add utility-view close button and `Escape` exit requirements.
- [ui-design.md](../../../../docs/specs/ui-design.md): specify the `.app__view` close button, accessible labels, return target, and `Escape` precedence.
- [visual-style-guide.md](../../../../docs/specs/visual-style-guide.md): record layout and optical right-edge alignment rules for the `.app__view` close control.

### Declared Files
- docs/design/ui-wireframes.html
- src/css/views.css
- src/service-worker.js
- docs/specs/ui-design.md
- docs/specs/visual-style-guide.md
- docs/requirements.md
- tests/unit/wireframes.test.js
- tests/e2e/wireframes.spec.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: [wireframes.test.js](../../../../tests/unit/wireframes.test.js) asserts the `.app__view` close button on all five utility screens and none on primary screens.
- Integration: [wireframes.spec.js](../../../../tests/e2e/wireframes.spec.js) checks close button visibility and [geometry.js](../../../../tests/e2e/geometry.js) alignment at `390` and `1280` px.

Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
