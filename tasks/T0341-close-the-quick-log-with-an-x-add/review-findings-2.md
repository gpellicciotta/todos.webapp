---
task: T0341
round: 2
verdict: rejected
blocking: 2
reviewer: "@giova"
reviewed_at: 2026-12-01T11:18:49Z
---
# Review Findings: Task T0341 (Round 2)

Reviewed by Claude at the owner's request, against foods-proposal.html, technical-spec.md, and the round 1 findings.
Checked live on the task worktree at 390 and 1280 px, with a weekly Sport time goal and a daily Calories kcal goal holding two commented entries.

## Summary

Round 1's phone layout, entry alignment, and × alignment are fixed; two defects remain.

## Verified

- The quick log has an × in its title row; its glyph ends level with the last button at 390 and 1280 px (358 and 1232 px).
- Cancel and + More are gone; Comment shows; Check & Log sits beside Log in both forms; the Log form has no checkbox.
- Entries show the comment on a second line, top-aligned, with an × whose glyph ends level with Log (374 and 1264 px) and the tooltip "Remove this entry".
- Removing an entry shows "Removed 640 kcal." with Undo, and the editor's progress and total update.
- No console errors or failed requests.

## Defects

- **Blocking:** At 1280 px the quick log's Time spent row stretches: the label sits at the far left and the h and min fields at the far right of a wide column, about 220 px apart, beside Comment.
  The proposal shows compact duration fields next to their label at wide widths.
  Keep the duration fields directly after their label, or put the label above them, so the label and its fields read as one control; Comment follows in the remaining width.
- **Blocking:** While a removal is pending, the task row in the list keeps the old progress.
  After removing 640 kcal, the editor reads "1,080 / max 1,600 kcal" and "In progress", but the Calories row still reads "1,720 / max 1,600 kcal · 120 over" with the over-limit status icon.
  Apply pending removals wherever the task's progress shows, so the row, its status button, and the editor agree until the toast closes or Undo is pressed.

## Required Rework

- Fix both defects, with a browser test for the wide quick log layout and a unit or browser test for the row during a pending removal.
- Recapture the quick log at 1280 px in light and dark, and the list row during a pending removal.
