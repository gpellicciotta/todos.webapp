---
task: T0449
round: 1
verdict: rejected
blocking: 1
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-12T11:27:28Z
---
# Review Findings: Task T0449 (Round 1)

## Summary
Reviewed commit `df65ee49` plus merge `c9d79c7f`, which brought in T0450 and T0451, live at 390 and 1280 px.
Lint, 2,802 unit tests, and 31 foods browser tests pass.
These work as specified: a valid unit saves on change, and a name-only new unit saves nothing.
Removing a unit offers Undo, and Escape restores one field, then closes.
The new food draft keeps Cancel and Create, and no page errors appear.
One defect breaks the spec line "An invalid unit shows its field error".

## Defects
1. **[Blocking] A duplicate unit name shows no error and silently saves nothing**
   - Repro: open a food with unit `piece` (50 kcal), choose Add unit, type `Piece`, Tab, `70`, Tab.
   - Result: no field error shows, the store keeps only `piece`, and the row looks saved.
     Closing the editor then drops `Piece` without a word.
   - Renaming an upper unit to the name of a lower unit fails the same way.
   - Cause: `validateFood` flags the later duplicate, `units.{{n}}.name` of the existing row.
     `saveUnit` calls `showUnitErrors(errors, rows, input)`, which shows only the changed input's error, so the message is filtered out.
   - Fix: when the changed unit duplicates another, show the error on the changed unit's name field.
   - Test: add a unit test and a browser check for a new unit named like an existing one.
     Both should expect the field error on the new row and no store change.

## Notes
- The worker version is now `2026-12-12.3` after the merge, since main took `.2`.
