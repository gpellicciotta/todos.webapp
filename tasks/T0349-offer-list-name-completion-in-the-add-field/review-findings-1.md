---
task: T0349
round: 1
verdict: rejected
blocking: 3
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-02T07:01:25Z
---
# Review Findings: Task T0349 (Round 1)

## Summary
Review by Claude at the owner's request, before the owner's hands-on review.
Suggestions open above the field, filter, complete, and close as specified at 390 px with touch and at 1280 px.
The branch commits an npm cache, completion inside an existing name leaves debris, and the after screenshots are stale.

## Defects
- Commit 089e0b8 adds about 300 `.npm-cache/` files, about 25 MB, including `_logs/*-debug-0.log`.
  - Remove `.npm-cache/` from the branch and add it to `.gitignore`.
  - `git diff --stat main...HEAD` must list only the declared source, test, and doc files.

- Choosing a suggestion with the caret inside an existing group leaves the old tail behind.
  - Text `Paint [Design] [Home]`, caret after `Paint [De`, ArrowDown, then Tab.
  - Result at 390 px: `Paint [Design] sign] [Home]`; expected `Paint [Design] [Home]`.
  - In `choose`, replace through the group's closing unescaped `]` when one follows the caret before any `[`.
  - Add this case to `add-bar.test.js`.

- The after screenshots in the companion folder predate the above-field decision.
  - `after-390-light.png` shows the list below the field, clipped; `after-1280-dark.png` shows no list.
  - Recapture the after screenshots at 390 and 1280 px, light and dark, with the list open above the field.

## Checked
- `[` lists every addable list; `[de` lists "Design", then "Dev & AI"; `\[de` opens nothing.
- A tap on "Dev & AI" gives `Fix bug [Dev & AI] `, closes the list, and keeps focus with the caret after the space.
- The preview reads "List: Dev & AI"; ArrowDown then Enter completes `[ho` to `[Home] `.
- Escape closes the open list and keeps the text; a second Escape clears the field.
- Geometry: the list is as wide as the field, left-aligned, and its bottom meets the field's top at both widths.
- A long name ends in an ellipsis; no console errors.
