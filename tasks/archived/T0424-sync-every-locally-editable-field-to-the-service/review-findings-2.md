---
task: T0424
round: 2
verdict: approved
blocking: 0
reviewer: "@gemini"
reviewed_at: 2026-12-10T08:37:37Z
reviewed_commit: "028740ee"
base_commit: "028740ee"
branch: main
session: antigravity-20261210-968e94
session_agent: antigravity
session_created_at: 2026-12-10T08:31:59Z
---
# Review Findings: Task T0424 (Round 2)

## Summary
Reviewed Round 2 rework commit `a680fe46` (diff `38b429cc..a680fe46`) on branch `task/T0424-sync-every-locally-editable-field-to-the-service` in worktree `work/T0424-sync-every-locally-editable-field-to-the-service`.

All Round 1 Required Rework items are resolved and verified:
- Both `replayEvents` (`src/js/core/occurrences.js:1176`) and `planUndo` (`src/js/sync/queue.js:782`) now pass `'creation-time'` to `applyRuleEdit`, so clearing `start-time` to `null` restores occurrence 1's default `start-time` (and recurring `due-time`) on import replay and on rule-edit rollback before queued events. Every `applyRuleEdit` call site in `src/` now supplies `creation-time`.
- `tests/unit/rule-sync.test.js` adds unit tests covering `planUndo` with a queued event after a rolled-back `start-time` edit, `replayEvents` clearing `start-time` for both one-off and recurring tasks, and the `recurrence-end-count` upper bound (`32,767`).
- `src/js/store/tasks.js` caps `recurrence-end-count` at `32,767` (throwing `ValidationError`, which `task-editor.js` surfaces on the field), documented in `docs/specs/local-store.md` and `CHANGELOG.md`.
- Round 1 process gaps fixed: `plan tasks validate --completion T0424` passes (`All 1 task file passed validation`), and `tests/unit/store-db.test.js:389` now reads `it('is version 9', ...)`.
- Verification in the T0424 worktree: `npx eslint .` exits 0; `node scripts/check-sw-version.mjs` passes (`VERSION 2026-12-10.3`); targeted unit tests (`rule-sync`, `store-db`, `backup`, `store-notes`, `stage-site`) pass (5 files, 228 tests); full `npm test` passes 92/93 files (2,675/2,676 tests) with only `tests/unit/stage-site.test.js` timing out under parallel load while passing 11/11 on its own; `npm run test:contract` against `C:\Dev-Projects\todos.server` passes 29/30 tests (including the T0424 goal/schedule round-trip test, with only the pre-existing `owner invitation` failure).

Approved with 0 blocking defects.

## Defects
None.

## Process Gaps
- **Unrecorded task branch/worktree in frontmatter:** Task frontmatter still records `branch: —` and `worktree: —` while commits `38b429cc` and `a680fe46` live on `task/T0424-sync-every-locally-editable-field-to-the-service` in `work/T0424-sync-every-locally-editable-field-to-the-service` (causing the pre-scaffolded review header to list `reviewed_commit: "028740ee"` on `main`). Ensure integration/stop merges that task branch.
- **Editor input `max` attribute for `recurrence-end-count`:** `src/js/views/task-editor.js` does not set `max: '32767'` on the `endCount` input control or check `<= 32767` client-side; `store.updateRules` still rejects values above `32,767` with a `ValidationError` that `save()` displays on the field, so no invalid value is stored or synced.

## Required Rework
None.
