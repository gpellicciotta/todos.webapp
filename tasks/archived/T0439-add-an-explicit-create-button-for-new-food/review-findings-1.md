---
task: T0439
round: 1
verdict: rejected
blocking: 1
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-11T14:16:26Z
---
# Review Findings: Task T0439 (Round 1)

## Summary
Reviewed commit `b4624c97` with `main` merged as `d5208721`, live at 390 and 1280 px by pointer and keyboard.
The new food draft is right; keep it: Cancel before a primary Create, Create disabled until valid, and focus on Name.
Enter creates and opens the new food, a duplicate name explains itself on leaving the field, and a changed draft asks first.
The unit Cancel and Save pair, its alignment, and Enter to save are right too.
One rule is not met: Escape in a unit field that was just typed in.

## Defects
1. **[Blocking] Escape in a just-changed unit field takes two presses to cancel the unit edits**
   - Repro at 390 and 1280 px: open `#/foods/a`, click kcal, type `55`, press Escape.
   - The first Escape changes nothing: kcal still reads 55 and Cancel and Save stay.
   - Only a second Escape restores 50 and hides the pair.
   - The same happens in Unit name: typing `s` after `piece`, then Escape, keeps `pieces`.
   - Cause: `unitDirty` in `foods.js` compares committed field values, which update only on `change`.
     The first Escape lets the panel commit the field; only then is the unit dirty.
   - Rule 2 in `ui-design.md` and the spec line "Escape in a changed unit cancels the unit edits" expect one Escape.

## Required Changes
- Make one Escape cancel the unit edits while the field still holds unsaved typing, in both unit fields.
- Add an e2e case that types and presses Escape without leaving the field, at 390 and 1280 px.
- Keep the existing case that leaves the field first.

## Notes
- **[Decided]** in the task stands: one Cancel and Save pair covers all unit rows.
- **[Decided]** in the task stands: Escape in a changed draft asks "Discard changes?" instead of dropping it.
- Dark mode screenshots are missing; add one at 390 px with the unit pair showing.

Review by Claude at the owner's request.
