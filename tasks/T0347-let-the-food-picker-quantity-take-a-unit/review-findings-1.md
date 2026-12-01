---
task: T0347
round: 1
verdict: rejected
blocking: 2
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-01T22:59:25Z
---
# Review Findings: Task T0347 (Round 1)

## Summary
Review by Claude at the owner's request, before the owner's hands-on review.
Units, conversions, refusals, and texts match the spec; fractions, added to scope on 2026-12-01, are missing.

## Defects
- Fractions are not parsed in `src/js/core/food-quantity.js`; see the Quantity Grammar in technical-spec.md.
  - Accept `a/b`, mixed `w a/b`, spaces around `/`, and `¼ ½ ¾ ⅓ ⅔ ⅛`, alone or after a whole number.
  - Reject `1/0`, `0/2`, and `1.5/2`; keep the three-decimal result rounding.
  - Status shows the fraction as typed with single spaces, such as `1/2 × 77 kcal = 38.5 kcal`.
  - Comment lines read `1/2 × Bread (piece)` and `1 1/2 kg Bread (100g)`.
  - Update the Quantity tooltip, ui-design.md Quick Log, and the CHANGELOG line to mention fractions.

- Tests lack the fraction cases listed under Tests in technical-spec.md.
  - Unit: `1/2`, `1 1/2`, `1 / 2`, `½`, `1½ kg`, `1/3` rounding, `1/0`, `1.5/2`, and `0/2`.
  - Integration: after `250g` of Bread, add `1/2` of a `piece` unit; check summed Amount and both Comment lines.

## Non-blocking
- Add a food-picker unit test for the cross-family status, such as `250 ml ≈ 250 g ÷ 100 g × 77 kcal = 192.5 kcal`.
- A unit named `0 g` reports "has no weight or volume"; a clearer message would help, but this is optional.
