---
task: T0325
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-01T00:36:15Z
reviewed_commit: "c9ba639"
base_commit: "8a6e467"
branch: task/T0325-list-pending-sharing-invitations-in-the-list-editor
session: claude-20261201-079b48
session_agent: claude-code
session_created_at: 2026-12-01T00:32:36Z
---
# Review Findings: Task T0325 (Round 1)

## Summary
Approved: the Pending invitations part meets every goal and passes its checks.

What the change delivers:
- The owner sees a Pending invitations part after People with access.
- Each row shows the email, "Invited as {{role}} · {{day}}" with an exact-time tooltip, and Cancel invitation.
- The empty state says "No pending invitations."
- Invite reloads, so the new row appears at once.
- Cancel calls `DELETE /api/sharing-requests/{{id}}` and removes the row only after success; a failure keeps the row and shows the reason.
- A timer drops invitations as they expire.
- A new list revision reloads both people and invitations, so accepted invitations move to People with access.
- Offline, Cancel invitation is disabled with the other controls.

Field names and the newest-first order match the service spec (`todos.server/docs/specs/rest-api-spec.md`, `SharingRequest`).

Checks I reran on c9ba639:
- `npx vitest run tests/unit/sharing.test.js`: passed, 21 tests (as part of the full unit run).
- `npx playwright test tests/e2e/sharing.spec.js tests/e2e/wireframes.spec.js`: passed, 33 tests.
- Contract suite with `TODOS_SERVER_DIR=.tmp/service`: passed, 29 tests.
- ESLint on the changed JS files: clean.
- `npm run check:sw`: OK, 167 files at VERSION 2026-12-01.7.
- Full `npx vitest run`: 2216 passed, 1 failed (`tests/unit/wireframes.test.js`, see Process Gaps).
  This failure is already on base 8a6e467, and main fixes it.

I inspected the after screenshots (light 390, dark 1280); they match the proposal's layout.

## Defects
None.

## Process Gaps
- Non-blocking: opening the editor offline shows "No pending invitations.", which may be wrong.
  Invitations are not cached across mounts, so "Offline, the rows show" holds only for rows read earlier in the same session.
  Consider a follow-up: hide the empty line, or say the list needs a connection, when no read has succeeded.
- Non-blocking: the branch does not include main.
  `git merge-tree` reports conflicts in `CHANGELOG.md`, `src/service-worker.js` (VERSION), and `scripts/sw-precache-hashes.json`.
  All three are mechanical: after resolving, rerun `node scripts/check-sw-version.mjs --update`.
  The contract-harness changes duplicate main's f1d9855 but merge cleanly.
- Non-blocking: the full unit suite has one failure from base, and it is not in the evidence.
  The failure is `wireframes.test.js`, caused by the `carol@example.com.` invite status line.
  Main already reworded that line, so it passes after the merge.
- Non-blocking: TDD evidence shows failures for three of the six new unit tests only.
  The tests for refresh-on-revision, failed cancellation, and timed expiry were added after the RED run.
  The log says the browser RED run was reproduced after the fact.
- Non-blocking: no test explicitly asserts that a non-owner never sees the Pending invitations heading.
  The existing read-only test covers this indirectly: it asserts no controls and no API calls.
- Non-blocking: these new user-facing strings are inline instead of in `STRINGS`:
  - "Invited as";
  - "Today" and "Yesterday";
  - the "Invitation to {{email}} cancelled." message.
- Non-blocking: the JSDoc of `run()` still types `part` as `'status'|'access'`, but it now also takes `'pendingStatus'`.
- Non-blocking: `pendingRow` has its own Today/Yesterday logic.
  Main now has a shared day helper (`src/js/views/editor-day.js`) that could replace it after the merge.
- Non-blocking: `destroy()` and `draw()` call `win.clearTimeout` without the `win?.` guard used elsewhere in the module.
- Non-blocking: the last command block in `validation-proof.md` holds a stray `A` instead of the lint output.

## Required Rework
None.
