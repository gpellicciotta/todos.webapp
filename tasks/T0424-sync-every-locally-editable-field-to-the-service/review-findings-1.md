---
task: T0424
round: 1
verdict: rejected
blocking: 1
reviewer: "@gemini"
reviewed_at: 2026-12-10T08:18:00Z
reviewed_commit: "028740ee"
base_commit: "028740ee"
branch: main
session: antigravity-20261210-a70ef7
session_agent: antigravity
session_created_at: 2026-12-10T08:06:30Z
---
# Review Findings: Task T0424 (Round 1)

## Summary
Reviewed commit `38b429cc` on branch `task/T0424-sync-every-locally-editable-field-to-the-service` in worktree `work/T0424-sync-every-locally-editable-field-to-the-service` (the task file frontmatter lists `branch: —` and `worktree: —`, while `main` holds unrelated uncommitted `v1.4.0-pre` edits).

The core fix is solid: `RULE_FIELDS` derives from `DEFAULT_RULES` so every lifecycle rule field flows through queue, push, adopt, backup import, and merge; `rulesToWire` translates `cancel` to `fail`; database version 9 triggers resync; and `tests/unit/rule-sync.test.js` guards against adding a rule field without sync. ESLint, the service worker hash check, all T0424 unit tests (`rule-sync`, `store-db`, `backup`, `store-notes`), and 29/30 contract tests (including the new goal/schedule round-trip test against `todos.server`, with only the pre-existing owner-invitation contract failure) pass.

Rejected for 1 blocking defect: two callers of `applyRuleEdit` omit `creation-time`, so clearing `start-time` back to `null` during import replay or when rolling back a `start-time` edit followed by a queued event fails to restore occurrence 1.

## Defects
1. **[Blocking] `applyRuleEdit` callers in `replayEvents` and `planUndo` omit `creation-time`, breaking `start-time` resets**
   - In `src/js/core/occurrences.js:978-983`, `applyRuleEdit` restores occurrence 1's `start-time` (and recurring `due-time`) on a `start-time` change only when `(rules['start-time'] ?? task['creation-time'])` is truthy.
   - `replayEvents` (`src/js/core/occurrences.js:1176`) calls `applyRuleEdit({ 'lifecycle-rules': active, 'current-occurrence': occurrence }, edit, time)` without `'creation-time': task['creation-time']`, even though `task['creation-time']` is in scope and `docs/specs/local-store.md:276` specifies that import replays move occurrence 1 the same way. When an imported backup replays or settles a rule edit that clears `start-time` to `null`, occurrence 1 keeps the old start/due times instead of returning to the default start.
   - `planUndo` (`src/js/sync/queue.js:782`) similarly calls `applyRuleEdit({ 'lifecycle-rules': rules, 'current-occurrence': events[0].undo.before }, edit, task['last-update-time'])` without `'creation-time': task['creation-time']`. If an offline `start-time` edit is followed by a queued `post-event` and the service rejects the `start-time` edit (e.g., `409 Conflict`), rolling back `start-time` to `null` leaves occurrence 1 at the rejected start time.

## Process Gaps
- **Completion lint failure (`TF020 [step-log-coverage]`):** `plan tasks validate --completion` fails because the `**[Read]**` step is checked `[x]` in the task file without a matching `**[Read]**` entry in `## Execution Log`.
- **Unrecorded task branch/worktree in frontmatter:** Task frontmatter records `branch: —` and `worktree: —` even though commit `38b429cc` lives on `task/T0424-sync-every-locally-editable-field-to-the-service` in `work/T0424-sync-every-locally-editable-field-to-the-service`. Confirm that `plan tasks stop` integrates the right branch rather than leaving the commit stranded or touching unrelated uncommitted edits on `main`.
- **Stale test description:** `tests/unit/store-db.test.js:389` still reads `it('is version 8', ...)` while asserting `expect(DB_VERSION).toBe(9)`.
- **Numeric upper bound difference on `recurrence-end-count` (follow-up note):** `todos.server` (`UpdateLifecycleRulesCommand.MAX_END_COUNT = 32767`) and `src/js/core/backup.js` (`COUNT_MAX = 32767`) cap `recurrence-end-count` at `32767`, while `src/js/store/tasks.js:174` and `src/js/views/task-editor.js:1134` accept any integer `>= 1` (producing a `400` rollback rather than silent reversion).

## Required Rework
1. Pass `'creation-time': task['creation-time']` to `applyRuleEdit` in both `src/js/core/occurrences.js:1176` (`replayEvents`) and `src/js/sync/queue.js:782` (`planUndo`).
2. Add unit test coverage verifying that clearing `start-time` to `null` restores occurrence 1's `start-time` (and recurring `due-time`) in `replayEvents` (import replay) and in `planUndo` when a queued event follows the rolled-back rule edit.
3. Re-run `npm test`, `npx eslint .`, `node scripts/check-sw-version.mjs` (updating the service worker hashes/version if precached files change), and the contract test against `todos.server`, and update `validation-proof.md`.
