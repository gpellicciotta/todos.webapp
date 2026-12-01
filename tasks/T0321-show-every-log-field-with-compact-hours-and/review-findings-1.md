---
task: T0321
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-01T01:53:01Z
reviewed_commit: "1b86128"
base_commit: "3cb3178"
branch: task/T0321-show-every-log-field-with-compact-hours-and
---
# Review Findings: Task T0321 (Round 1)

## Summary
Approved: the work meets every goal and technical-spec item, and all required checks pass.

- Log form shows every field all the time, with the goal's measure first.
  - Amount goal order: amount, time, check.
  - Time goal order: time, amount, check.
  - Check goal order: check, amount, time.
- The "+" buttons and their reveal state are gone, and "Label (optional)" is now "Comment".
- The duration field is a `role="group"` named by its label.
  - It holds Hours and Minutes inputs with hidden labels and `min = 0`; Minutes also has `max = 59`.
  - Target on Configuration uses the same field.
- The e2e test checks that "min" ends level with Amount.
  - Screenshots show it also ends level with the Check box.
- The Notes add field has a hidden "Add or search notes" label and spans the editor.
- Goal and Recurrence are drop-downs labeled by their bold section headings, and save behavior is unchanged.
- List chips follow Add to list, inside its field.
  - Each chip is `--space-6` tall.
  - Each remove button has a 44 px hit area from a `::after` extension.
  - Rows are spaced `--target-min − --space-6` apart, so hit areas never overlap.
- The CSS matches the proposal's `PROPOSED_CSS` rules and uses semantic tokens only.
- ui-design.md, the wireframe page (with a new Time goal state), and CHANGELOG.md are updated.

Checks I ran in the worktree:

- `npx vitest run`: 80 files, 2,245 tests passed.
- `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js` with `E2E_PORT=8913`: 49 passed.
- `npx eslint src tests`: exit 0, no findings.
- I inspected the 390 px light/dark and 1280 px captures for Status, Notes, and Configuration.
  - They match the T0320 proposal screens.

## Defects
None.

## Process Gaps
- Non-blocking: dead CSS remains.
  - `.task-editor__log-add` and `.task-editor__log-add:empty` in `src/css/app-components.css` no longer match any element.
- Non-blocking: dead guards remain in `src/js/views/task-editor.js`.
  - The `!logParts.{check,amount,time}.hidden` checks in the log submit handler are now always true.
- Non-blocking: scratch files clutter the companion directory.
  - Backups: `notes-after-backup.js`, `task-editor-after-backup.js`, `views-after-backup.css`, `wireframe-after-backup.html`.
  - Duplicate logs: `*-final2.txt`.
- Non-blocking: TDD order was only partly kept.
  - Only the first regression test was committed before implementation.
  - Per the Execution Log, the other failing assertions were run against the baseline after implementation.
  - The red output in validation-proof.md is real but was captured late.

## Required Rework
None.
