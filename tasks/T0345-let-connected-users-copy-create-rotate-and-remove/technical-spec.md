## Technical Specifications
### Context
- Consumes the server routes from `todos.server` task `T0328`: `GET /api/calendar-feeds`, `POST /api/calendar-feeds`, `POST /api/calendar-feeds/{{feed-id}}/rotate`, and `DELETE /api/calendar-feeds/{{feed-id}}`.
- Requires `review: human` per `AGENTS.md` because it adds UI sections in Settings and the list editor.

### Settings and List Editor UI
- Extract a shared view module `src/js/views/calendar-feed.js` used by both Settings and the list editor.
- Mount it in `src/js/views/settings.js` (after `Reminders`) with `list-id: null`.
- Mount it in `src/js/views/list-editor.js` (after `Sharing` on saved lists, omitted on `#/lists/new`) with `list-id: list.id`.
- **[Decided]** Every effective role on a saved list (`viewer` and up) sees the Calendar feed section in the list editor.
  Each collaborator manages their own private feed for that list.
- Local mode (`session.state() === 'local'`): render a muted prompt linking to `#/connect`, matching `sharing.js`.
- Connected, no feed for this scope: render short explanatory copy and a `Create calendar link` button (`POST /api/calendar-feeds`).
  After creation, move focus to the read-only URL field per `AGENTS.md`.
- Connected, feed exists: render a read-only input displaying `feed.url` (re-copyable anytime) and three action buttons.
  - `Copy link`: calls `navigator.clipboard.writeText` and shows a polite toast `"Calendar link copied."`.
  - `Reset link`: secondary button opening a confirmation dialog warning that calendar apps using the current link will stop updating.
    Confirming calls `POST /api/calendar-feeds/{{id}}/rotate`, updates the input value, and toasts `"Calendar link reset."`.
  - `Remove link`: secondary or danger button opening a confirmation dialog, calling `DELETE /api/calendar-feeds/{{id}}`, and returning to `Create calendar link`.
- Connected while offline: disable mutation buttons (`Create calendar link`, `Reset link`, `Remove link`) with a muted offline status line.
  Keep an already-loaded URL copyable while offline.
- Follow Layout and Alignment Rules in `docs/specs/visual-style-guide.md`, and assert geometry at `390` and `1280` px with `tests/e2e/geometry.js`.
- Update `docs/design/ui-wireframes.html` for both `settings` and `list-editor` screens.
- Keep `/api/calendar-feeds` network-only (uncached) in `src/service-worker.js`, bump `VERSION`, and refresh precache hashes.

### Declared Files
- src/js/views/settings.js
- src/js/views/list-editor.js
- src/css/views.css
- src/service-worker.js
- docs/requirements.md
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- New, not counted: `src/js/views/calendar-feed.js`, `tests/unit/calendar-feed.test.js`, `tests/e2e/calendar-feed.spec.js`.

Size estimate: 7 files, 260 lines.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: in `tests/unit/calendar-feed.test.js`, local mode renders the `#/connect` link.
- Unit: connected without a feed renders `Create calendar link` and moves focus to the URL input on create.
- Unit: connected with an existing feed renders the read-only `url`, copies it to the clipboard, confirms before rotating or deleting, and disables mutations when offline.
- Unit: the list editor mounts the Calendar feed section for `viewer`, `task-editor`, `editor`, and `owner` on saved lists, and omits it on `#/lists/new`.
- Integration: in `tests/e2e/calendar-feed.spec.js` with mocked `/api/calendar-feeds` routes, creating, copying, resetting, and removing both feeds work end-to-end and pass `geometry.js` checks at `390` and `1280` px.

Completion check: `npx vitest run tests/unit/calendar-feed.test.js`, `npx playwright test tests/e2e/calendar-feed.spec.js tests/e2e/wireframes.spec.js`, `npm run lint`, and `npm run check:sw` pass.
