---
task: T0434
round: 1
verdict: rejected
blocking: 1
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-11T10:55:23Z
---
# Review Findings: Task T0434 (Round 1)

## Summary
Reviewed commit `ecd031fa` with `main` merged as `6665ba31`, through its tests and screenshots at 390 and 1280 px.
The skeleton shapes, the pulse, reduced motion, the hidden status, the working Close, and the editor switch are right; keep them.
One rule of the approved T0433 spec is not met.

## Defects
1. **[Blocking] On Stats and the Recycle bin, the real rows land lower than the placeholder rows**
   - `ui-design.md` Loading Skeletons says the first placeholder row starts where the first real row will.
   - The new line 866 records the gap instead of closing it, so the rows jump down when the view shows.
   - Recycle bin: give the placeholder the room of the find field, the filter chips, the count, and the note.
     Use placeholder bars and blocks of their real heights, so the first row lands on the first real row.
   - Stats: after the search placeholder, add placeholders for the info line and the key, for the same reason.
   - Remove line 866 once they land.

## Required Changes
- Assert in `tests/e2e/shell.spec.js`, at 390 and 1280 px, that the first placeholder row's top is within 1 px of the first real row's top on Recycle bin and Stats.
- Update the T0433 wireframe states if the shapes change, and refresh the screenshots in `validation-proof.md`.

Review by Claude at the owner's request.
