---
task: T0339
round: 2
verdict: rejected
blocking: 2
reviewer: "@giova"
reviewed_at: 2026-12-01T14:25:40Z
---
# Review Findings: Task T0339 (Round 2)

The owner reviewed round 2 live on the task worktree and found the editor OK, apart from two changes to Add unit.

## Blocking

1. **+ Add unit appends the new row at the bottom.**
   Add the new unit row at the top of the units table, directly under the column headings.
   **[Decided]** The stored order matches: a saved new unit comes first in the food's units, so the catalogue row lists it first too.
2. **+ Add unit leaves the focus on the button.**
   Move the focus into the new row's Unit name field, so the owner can type at once.

## Standing Rule to Record

The owner set a general rule: an Add or + button moves the focus to the first or most important field of what it added.
- Add it as a bullet under Accessibility Rules in `docs/specs/visual-style-guide.md`, a declared file.
- Name the add bar as an example: after an add, the focus stays in the add field.
- Other views get audited in a follow-up task; this task only covers + Add unit.

## Tests to Add

- Unit, in `tests/unit/foods-view.test.js`: Add unit inserts the empty row first and focuses its Unit name input.
- Integration, in `tests/e2e/foods.spec.js` at 390 and 1280 px: after + Add unit, `document.activeElement` is the first row's Unit name input.
  Typing a name and kcal then shows that unit first in the food's catalogue row.
