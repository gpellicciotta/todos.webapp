---
task: T0323
round: 1
verdict: rejected
blocking: 1
reviewer: "@claude"
reviewed_at: 2026-11-30T18:01:16Z
reviewed_commit: "56cf0cb"
base_commit: "7b35938"
branch: task/T0323-keep-the-desktop-add-bar-between-the-sidebars
session: claude-20261130-87d54f
session_agent: claude-code
session_created_at: 2026-11-30T17:58:10Z
---
# Review Findings: Task T0323 (Round 1)

## Summary
Both features work as specified, but the change misses the service worker `VERSION` bump, so `npm run check:sw` fails.
- Add bar: the `views.css` override reproduces the spec's wide grid areas exactly.
  The 1280 px screenshot shows the bar in the main column, with the sidebar and panel reaching the bottom.
- Sync log: the status box shows the state, the last sync time with a full-date tooltip, and Sync now, in every state.
  It is a `role="status"` live region and disables Sync now while a sync runs.
  An error shows the engine's error text.
- Reviewer reruns, all passing:
  - `npx vitest run tests/unit/sync-log-view.test.js`: 13 passed.
  - `npx playwright test tests/e2e/shell.spec.js tests/e2e/settings-sync.spec.js tests/e2e/wireframes.spec.js`: 58 passed.
  - `npx eslint .`: exit 0.
  - `node src/vendor/design/bin/check.mjs`: integrity PASS, conformance PASS.
- Reviewer rerun, failing: `npm run check:sw` (see Defects).

## Defects
1. **Blocking: precached files changed without a service worker `VERSION` bump.**
   `npm run check:sw` prints:
   ```text
   ERROR: precached files changed but VERSION is still 2026-11-28.33:
     css/views.css
     js/views/sync-log.js
     js/views/task-editor.js
   ```
   - `docs/devops.md` says to bump `VERSION` with every change to a precached file; CI runs this check.
   - Without the bump, installed PWAs keep the old `views.css` and `sync-log.js`, so neither feature reaches them.
   - Earlier feature commits bump it in the same commit, for example 7dd1fe0.
   - `task-editor.js` comes from T0322 (7b35938, already on main), which also skipped the bump.
     One bump plus `--update` here covers all three files.

## Process Gaps
- Non-blocking: the Sync log reads only `sync.state()`, but the sync indicator also checks `session.state()` for `local` and `sign-in-needed`.
  After a session expires and before the next engine run, the box can show a stale state and keep Sync now enabled.
  The spec only requires the Syncing and error states, so this is not a defect.
- Non-blocking: when the Sync log is in the Sign in needed, Waiting for your answer, or Update required state, Sync now stays enabled.
  In those states the popover offers Sign in, Open Settings, or Check for update instead.
  A click is harmless, since the engine just reports the same state again.
- Non-blocking: the validation proof does not record a `check:sw` run.
  Adding it to the verify steps of UI tasks that touch precached files would have caught the defect.

## Required Rework
1. Bump `VERSION` in `src/service-worker.js`.
2. Run `node scripts/check-sw-version.mjs --update`, then commit `scripts/sw-precache-hashes.json` with the bump.
3. Confirm that `npm run check:sw` exits 0, and record that output in validation-proof.md.
