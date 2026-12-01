---
task: T0329
round: 2
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-01T01:11:11Z
reviewed_commit: "6f25aa0"
base_commit: "3d6bc82"
branch: task/T0329-add-the-foods-screen-with-find-add-edit
session: claude-20261201-2e54d0
session_agent: claude-code
session_created_at: 2026-12-01T01:05:11Z
---
# Review Findings: Task T0329 (Round 2)

## Summary
Approved: commit `6f25aa0` completes the round 1 rework without adding regressions.

Rework verified:
- `tests/e2e/shell.spec.js:567` and `:584` now expect `'Foods'` between `'Recycle bin'` and `'Settings'`.
- validation-proof.md records a passing run of `shell.spec.js`, `foods.spec.js`, and three more specs (70 passed).

Optional round 1 gaps also fixed:
- Duplicate-name focus now follows field order, so Name gets focus before unit errors. A new unit assertion covers it, and failing output is recorded.
- The Foods e2e spec now checks that the food leaves the list after Delete, before Undo.
- The `layout.js` and `user-menu.js` doc comments now list Foods.
- The service worker version and precache hashes are bumped. `check:sw` passes.

Reviewer runs on `6f25aa0`:
- `npm test`: 79 files, 2233 tests passed (exit 0).
- `npm run lint`: exit 0.
- `npm run check:sw`: "OK: 170 precached files match VERSION 2026-12-01.12." (exit 0).
- `$env:E2E_PORT='8792'; npx playwright test --reporter=line`: full default suite, 345 passed (exit 0).

## Defects
None.

## Process Gaps
Non-blocking:
- `src/js/ui/user-menu.js:6` still says "then four items". The menu now has five: the connection state, Recycle bin, Foods, Settings, and Help.
- validation-proof.md records an `npm test` failure from a run that overlapped the browser tests. A clean rerun follows it, and my run passed. Leaving the failed run in the proof is noisy but not false.
- Round 1 gaps not taken up remain non-blocking: no sort-order, invalid-badge, or unknown-ID unit tests, and error spans sit inside labels.

## Required Rework
None.
