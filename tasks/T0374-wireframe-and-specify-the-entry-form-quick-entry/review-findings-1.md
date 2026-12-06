---
task: T0374
round: 1
verdict: rejected
blocking: 3
reviewer: "@giova"
reviewed_at: 2026-12-06T12:45:39Z
---
# Review Findings: Task T0374 (Round 1)

Reviewed by Claude at the owner's request, against design/ and technical-spec.md, with the owner's entry-review.md.
Checked the wireframe screenshots at 390 and 1280 px against design/shots/; the wireframe tests pass.
The task branch now has main merged (fa4e803); the CHANGELOG.md conflict is resolved.

## Summary

The row-click and quick entry wireframes match the proposal, and the owner accepted R1 to R3.
One owner change and two spec defects remain.

## Defects

- **Blocking (owner, R3):** In the wide food form, put Log directly to the right of Quantity, on the same line.
  Today the kcal sum sits between Quantity and Log.
  Place the sum where it does not separate them, for example under the fields row, aligned right.
  Update the food, food-search, and food-amount states, ui-design.md Food Parts, and the screenshots.
- **Blocking:** ui-design.md Food Parts drops Quantity's input rules without a decision.
  Restore them: counts and fractions, kcal, and mg, g, kg, ml, cl, dl, and l against a measured unit.
  Keep the 1 g per ml conversion marked approximate, rounded to three decimals, and an incompatible unit disabling Log.
- **Blocking:** TSK-4 says "Closed ... rows take no click", which contradicts unchecking a done "at least 1" task.
  Name the rows that take no click exactly: failed, cancelled, upcoming, and a closed recurring series.
  Check that ui-design.md Task Row says the same.

## Nits

- TSK-24 sits between TSK-21 and TSK-22; move it after TSK-23 to keep the numeric order.
