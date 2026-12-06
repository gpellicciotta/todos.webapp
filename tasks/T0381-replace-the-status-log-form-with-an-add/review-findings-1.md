---
task: T0381
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-06T20:21:53Z
reviewed_commit: "7232b82"
base_commit: "68d9215"
branch: task/T0381-replace-the-status-log-form-with-an-add
---
# Review Findings: Task T0381 (Round 1)

## Summary
Approved. The Status Log form is replaced by a right-aligned `+ Add entry` button that opens the shared entry form box in place.
The box is titled "Add entry" or "Add entry on {{period}}", and it focuses its first field on open.
It holds the measure's parts, optional Time spent, Comment, When, and the Times checkbox ("Counts as done" or "Counts as one").
Amount and Reading accept a comment-only entry.

I re-ran the checks in the worktree:
- `npx vitest run tests/unit/task-editor.test.js`: 156 passed.
- `npx playwright test tests/e2e/task-editor.spec.js`: 45 passed, including the new Add entry scenarios at 390 and 1280 px.
- `npx vitest run`: 88 files, 2479 tests passed.
- `npm run lint`: clean.
- `npm run check:sw`: OK, 179 precached files match VERSION 2026-12-06.10.

The before and after screenshots show the box matching the spec at 390 px (light) and 1280 px (dark).
The Execution Log claims match the diff and my results.

## Defects
None.

## Process Gaps
Non-blocking:
- `src/css/app-components.css` (lines 744, 745, 1127-1161) and `src/css/views.css:563` keep `.task-editor__log*` rules for the removed Log form. They are now dead CSS, so a later cleanup can remove them.
- `src/js/store/tasks.js`, `tests/e2e/quick-log-food.spec.js`, and `docs/specs/ui-design.md` are outside the declared 6 files. The Execution Log notes this. The store change is needed for When, and the diff is consistent with the task.
- `tests/e2e/task-editor.spec.js:1538` and `tests/unit/task-editor.test.js:1800` still assert the absence of `log-form`. This is harmless, since they act as regression guards.

## Required Rework
None.
