---
task: T0330
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-01T01:21:15Z
reviewed_commit: "cc21335"
base_commit: "210e72b"
branch: task/T0330-let-the-quick-log-of-a-kcal-amount
session: claude-20261201-768807
session_agent: claude-code
session_created_at: 2026-12-01T01:18:23Z
---
# Review Findings: Task T0330 (Round 1)

## Summary
Approved: the From food picker meets every goal and technical-spec rule, and all checks pass.

Reviewer reruns at `cc21335`:
- `npx vitest run tests/unit/quick-log.test.js`: 22 passed.
- `npm test`: 79 files, 2239 tests passed, exit 0.
- `npm run lint`: exit 0.
- `npx playwright test tests/e2e/quick-log-food.spec.js`: 1 passed.
- `npx playwright test tests/e2e/list.spec.js` (existing quick log flows): 21 passed.

Verified against the spec and the `quick-log` wireframe's food state:
- The picker shows only for `amount` goals in `kcal`, ignoring case, with foods present.
- It sits above Amount and holds Food (combobox, `foldText` filter, arrow keys, Enter, Escape), Unit, Quantity, and Manage foods.
- Amount is `quantity × kcal` rounded to 3 decimals and stays editable.
- The snapshot label `{{quantity}} × {{food}} ({{unit}})` fills unless the user typed one, and the Label part un-hides.
- `parseEntry` is unchanged, and the posted entry holds only `amount` and `label` (unit test asserts exact equality).
- `task-list.js` passes only valid foods.
- The before and after screenshots are genuine and match the wireframe in compact and wide sizes, light and dark.

## Defects
None.

## Process Gaps
Non-blocking:
1. Declared files list `src/css/views.css`, but the styles landed in `src/css/app-components.css`. The task file does not record this change.
2. The `createQuickLog` JSDoc lacks an `options.foods` entry, and the module header does not mention the picker.
3. No test covers "Manage foods opens `#/foods` and closes the quick log." The spec's Tests list never asked for one, so this is a coverage gap only.
4. Small UX edges, none of them contradicting the spec:
   - The listbox stays open with `aria-expanded="true"` when focus leaves Food by Tab, because there is no blur handler.
   - Typing in Food clears a hand-typed Amount, even before any food is chosen.
   - Once the user edits Label, clearing it never restores the snapshot, because `typedLabel` stays true.
   - `onLog` blocks on a quantity error even with no food chosen, unlike the two `chosen &&` guards beside it. Those guards are also redundant with the `onLog` check.
5. The picker strings ('From food', 'Food', 'Unit', 'Quantity', 'Manage foods', the quantity error) are inline literals, not entries in `STRINGS`.

## Required Rework
None.
