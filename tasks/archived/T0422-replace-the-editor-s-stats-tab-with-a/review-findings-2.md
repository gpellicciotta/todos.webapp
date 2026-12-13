---
task: T0422
round: 2
verdict: rejected
blocking: 2
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-11T07:38:24Z
---
# Review Findings: Task T0422 (Round 2)

## Summary
Reviewed commit `b2c7c9b0` (round 2 rework `a5534ac0` with `main` merged), live at 390 and 1280 px.
The Stats button, the close targets, and the removed links are right; keep them.
Two visual details of the per-task chart and table still need work.

## Defects
1. **[Blocking] The chart and its legend sit right of center**
   - The y-axis labels take a left gutter, and the plot then runs to the column's right edge.
   - Measured: at 1280 px the column spans 408–1128, the plot 496–1128, and the legend items 496–920.
   - At 390 px the column spans 16–374, the plot 104–374, and the legend items 104–344.
   - Center the chart horizontally in the stats column, with the legend centered under it.
   - Mirror the label gutter on the right, so the plot's center is the column's center.
   - Shrink the label gutter to the widest axis label, so the phone plot stays as wide as it can.
   - This replaces round 1 finding 3: the legend no longer starts at the plot's left edge.
2. **[Blocking] The table ends with two grey lines**
   - The last row's bottom border and the section's bottom border draw two lines 18 px apart.
   - Measured: last row border at y=1108 and section border at y=1126 at 390 px; 1080 and 1097 at 1280 px.
   - Drop the closing border of the last section of the per-task Stats screen, in Chart and Table modes alike.
   - Keep the last table row's own border.

## Required Changes
- Assert with `tests/e2e/geometry.js`, at 390 and 1280 px, that:
  - the plot's center and the legend items' center are within 1 px of the stats column's center;
  - nothing draws a horizontal line below the table's last row border.
- Update the One task and Task Stats parts of `docs/specs/ui-design.md` and the Stats wireframe.

Review by Claude at the owner's request.
