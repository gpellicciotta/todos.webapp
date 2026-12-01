---
task: T0339
round: 1
verdict: rejected
blocking: 1
reviewer: "@giova"
reviewed_at: 2026-12-01T12:47:11Z
---
# Review Findings: Task T0339 (Round 1)

Reviewed by Claude at the owner's request, against foods-proposal.html, technical-spec.md, and the owner's review of the old editor.
Checked live on the task worktree at 390 and 1280 px.

## Summary

The editor meets the owner's five points and the proposal, except that Add unit draws its plus as text.

## Verified

- The title reads Food, and the header holds "Close the food editor" at both widths.
- No Save or Cancel; a unit added with its kcal shows in the Potatoes row at once and is stored ("1 large:280").
- Name and Info link sit in the label column with a gap between them; the list editor's Name and Description do too.
- Units has its heading with Add unit at the right, one set of column headings, and compact rows; notes take their own line in the default panel.
- The × of a unit has the tooltip "Remove 100g baked", ends level with the fields and Delete food (1264 and 374 px), and removing shows "Removed unit 100g boiled." with Undo, which restores the unit in place.
- A food added from the add bar opens with one empty unit row and "Add a unit with its kcal to log this food."
- Delete food sits in the Danger zone under "Deleting a food keeps the entries logged from it."
- No console errors or failed requests.

## Defects

- **Blocking:** Add unit reads "+ Add unit" with a typed plus sign; the proposal and every other add button, such as the add bar's Add, use the sprite's `plus` icon.
  Use `spriteIcon(doc, 'plus')` before the label, as the add bar does, and cover it in the unit test.

## Required Rework

- Fix the defect and recapture the editor at 390 and 1280 px.
