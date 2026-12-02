## Technical Specifications

### Server Facts
- `GET /api/status` is public, never refused, and returns `repository-version`, such as `"0.21.0"`.
- On 2026-12-01, production returned version `5.0.2` and `repository-version` `0.21.0`.
- Schema 0.23, in todos.server 5.0.3-pre, raises the log entry `label` limit from 100 to 500 characters.
- The same server release adds `GET /api/lists/{{list-id}}/sharing-requests` and its cancel call; 5.0.2 lacks both.
- A push refused with 400 rolls the change back locally (`src/js/sync/push.js`), so a too-long label loses the entry.

### Server Capabilities
- Add `src/js/sync/server-info.js`: it reads `/api/status` from the session's server and keeps two capabilities.
  - `labelMax`: 500 when `repository-version` is at least `0.23.0`, else 100.
  - `pendingInvitations`: true when `repository-version` is at least `0.23.0`, else false.
- It reads the status when a signed-in session starts and at the start of each sync, at most once a minute.
- It stores the last read in localStorage, so a reload and offline use keep the last known server's limits.
- **[Decided]** Without any successful read, the safe limits apply: 100 characters and no pending invitations.
- A local-only session, never signed in, has no server: it keeps 500 characters, since nothing syncs.
- Compare versions numerically per part; an unparseable version counts as older than 0.23.

### Comments
- The quick log, the task editor's Log form, and the store's label validation use `labelMax` instead of a fixed 500.
- The counter and the error read the active limit: "Use at most 100 characters."
- An entry already queued with a longer label is not rolled back silently.
  Before pushing, the sync cuts it to `labelMax` characters, ending in "…", and logs one "shortened" Sync log line naming the task.
- Help text and specs that state 500 say "up to 500 characters, or 100 with an older server".

### Pending Invitations
- While `pendingInvitations` is false, the sharing view hides its Pending invitations part and sends no `sharing-requests` call.
- Invitations still send; their codes keep working as today.

### Declared Files
- src/js/sync/server-info.js
- src/js/sync/push.js
- src/js/sync/engine.js or the module that starts a sync
- src/js/store/tasks.js
- src/js/views/quick-log.js
- src/js/views/task-editor.js
- src/js/views/sharing.js
- docs/specs/ui-design.md
- docs/requirements.md
- tests/unit/server-info.test.js
- tests/unit/quick-log.test.js
- tests/unit/task-editor.test.js
- tests/unit/sharing.test.js
- tests/unit/push.test.js
- tests/e2e/sync.spec.js or the browser spec that fakes the server
- CHANGELOG.md
- src/service-worker.js

### Tests
- Unit: `repository-version` 0.21.0 gives 100 and no invitations; 0.23.0 and 0.24.1 give 500 and invitations; no read gives 100.
- Unit: a failed status read keeps the stored capabilities; a local-only session keeps 500.
- Unit: with 100, the quick log refuses 101 characters with "Use at most 100 characters."
- Unit: a queued entry with a 300-character label pushes 100 characters ending in "…" and logs one "shortened" line.
- Unit: the sharing view sends no `sharing-requests` call and hides Pending invitations with schema 0.21.0.
- Integration: with routes faking `/api/status` at 0.21.0, logging a 150-character comment is refused before it is posted.
  At 0.23.0, the same comment logs and syncs.

Completion check: the unit tests above and the browser spec pass with `npx vitest run` and `npx playwright test`.
Size estimate: 14 files, 380 lines
Size note: one capability module, its uses in three views and the sync, and their tests.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
