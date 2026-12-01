---
task: T0344
round: 1
verdict: rejected
blocking: 1
reviewer: "@giova"
reviewed_at: 2026-12-01T16:40:46Z
---
# Review Findings: Task T0344 (Round 1)

Reviewed by Claude as the owner's first reviewer, live on the task worktree at 390 px (touch) and 1280 px, light and dark.

## Verified

- The link icon sits right after the name, top-aligned with it, as its own `<a>` outside the row's open link.
- Its hit area is 44 × 44 px; a long name ellipsizes before it at 390 px; a food without a link shows none.
- The tooltip reads "Open {{url}}"; clicking opens the link in a new page and leaves the editor closed.
- Tab order: open link, info link, next row. No console errors beyond the deliberately refused test host.
- The editor shows "Link works" with a check for a reachable host, and the saved-anyway text for a refused one.
  The refused link stays stored.

## Blocking

1. **The row's edges no longer open the editor.**
   The padding moved from `.food-row__open` to the `li.food-row`.
   Clicks in the row's outer band, 8 px above and below and 12 px at the sides, now hit the `li` and do nothing.
   The spec says clicking the rest of the row still opens the food editor; before this task the whole row did.
   Fix: let the open link cover the whole row again.
   For example, a `::before` on `.food-row__open` spanning the `li` (`position: absolute; inset: 0`), with `.food-row__link` above it.
   Test: in foods.spec.js, clicking 3 px inside the row's top-left corner and its right end opens the editor.

## Non-Blocking

- The tooltip breaks the address mid-word ("ok.example/yogu" / "rt") in its narrow box.
  Consider a wider maximum for this tooltip, such as `40ch`, so short addresses stay on one line.
  See [review-1-tooltip-1280.png](review-1-tooltip-1280.png).
