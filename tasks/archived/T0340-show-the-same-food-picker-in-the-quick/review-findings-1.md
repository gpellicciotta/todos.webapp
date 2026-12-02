---
task: T0340
round: 1
verdict: rejected
blocking: 2
reviewer: "@giova"
reviewed_at: 2026-12-01T17:16:22Z
---
# Review Findings: Task T0340 (Round 1)

Reviewed by Claude as the owner's first reviewer, live on the task worktree at 390 px (touch) and 1280 px, light and dark.
Checked against food-picker-proposal.html and technical-spec.md.

## Verified

- Legend "From food catalogue", no border, the shaded band in both themes; "Manage foods" is gone.
- Quick log at 1280 px: Food, Unit, and Quantity on one line; at 390 px, Unit and Quantity share the second line.
- ↓ Add is disabled without a food, and exactly as wide as Quantity, right under it, in both forms.
- The sum reads "1.5 × 122 kcal = 183 kcal" and changes nothing by itself.
- Adding 1.5 × Potatoes and 1 × Rice gives Amount 313 and two Comment lines; the picker clears and Food has the focus.
- Comment starts 44 px high, as high as Amount, and grows with its lines.
- Task editor: the picker spans the panel, its band bleeds to the panel edges, and its fields line up with Amount (kcal).
- No console errors.

## Blocking

1. **In the quick log, the band stops short of the right edge.**
   The band bleeds to the form's left edge but not its right one.
   Its fields end 24 px before Comment's right edge: 1208 vs 1232 px at 1280, and 334 vs 358 px at 390.
   The spec says the band bleeds to the form's inline edges, so its fields line up with Amount and Comment.
   Fix: give the quick log's band the same bleed on both sides; Quantity and ↓ Add then end level with Comment.
   Test: in quick-log-food.spec.js at 390 and 1280 px, the right edges of Quantity, ↓ Add, and Comment are equal.
   See [review-1-quick-1280.png](review-1-quick-1280.png) and [review-1-quick-390-dark.png](review-1-quick-390-dark.png).
2. **Suggestions show units without their kcal.**
   A suggestion reads "100g baked, 100g boiled".
   The spec and the T0337 proposal show each unit with its kcal: "100g baked 122 kcal · 100g boiled 93 kcal".
   Fix: render each unit as "{{unit}} {{kcal}} kcal", joined by " · ".
   Test: a unit test asserts the Potatoes suggestion text.

## Non-Blocking

- Amount shows "313" left-aligned in both forms.
  The accepted proposal right-aligns Amount with tabular figures, like Quantity; please match it.
