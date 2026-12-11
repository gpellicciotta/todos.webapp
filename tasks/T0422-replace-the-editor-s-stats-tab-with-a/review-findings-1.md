---
task: T0422
round: 1
verdict: rejected
blocking: 2
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-11T01:04:18Z
---
# Review Findings: Task T0422 (Round 1)

## Summary
Reviewed commit `346cb084` on branch `task/T0422-replace-the-editor-s-stats-tab-with-a`, live at 390 and 1280 px.
Removing the fifth tab and restoring the tab font are right; keep them.
The way from the editor to a task's stats, and the way back, need to change.

## Defects
1. **[Blocking] A tab strip that navigates away is not intuitive**
   - History's `History` and `Stats` strip looks like tabs, but `Stats` leaves the editor.
   - Remove the strip. Put a `Stats` button next to `Refresh` in History, with the same button style.
   - Show it only for recurring tasks, as the strip was; it opens `#/stats/{{task-id}}`.
2. **[Blocking] The per-task Stats screen has three ways out instead of one**
   - Remove the `All recurring tasks` back link and the `Open task` link from the per-task Stats screen.
   - The view's close button (and Escape, where Utility view exit allows it) is the only way out:
     - Opened from a task editor's `Stats` button: return to that task's editor, on History.
       Focus returns to the `Stats` button.
     - Opened from a row of the Stats overview: return to the overview, keeping its search text.
     - Opened any other way, such as a direct link: return to the overview.
   - Closing the overview keeps the Utility view exit behavior of `ui-design.md`.
   - Name the close button for where it goes, such as `Back to {{task}}` or `Back to Stats`, or keep `Close Stats`; state the choice.

3. **[Added after filing] The chart legend is not aligned with the chart**
   - The owner reported it after the rejection was filed, so the `blocking` count above leaves it out; treat it as blocking.
   - Measured on `346cb084`, per-task Stats, Chart mode: the legend starts at the content edge, under the y-axis labels.
     The plot starts 88 px further right (1280 px: legend 408, plot 496; 390 px: legend 16, plot 104).
     So the legend lines up with neither the bars nor the `1 Nov` axis label.
   - Align the legend's start with the plot's start at both widths, and assert it with `tests/e2e/geometry.js`.
   - If the owner's intent differs, the wireframe review decides; state the chosen edge in `ui-design.md`.

## Required Changes
- Update the Stats and Task Editor sections and Utility view exit in `docs/specs/ui-design.md`, and the wireframes.
- Cover both close paths, by pointer and keyboard, at 390 and 1280 px in `tests/e2e/stats.spec.js`.
- Assert the `Stats` and `Refresh` buttons' alignment and proximity with `tests/e2e/geometry.js`.
- Recount the size; the removed links and moved tests may change it.

Review by Claude at the owner's request.
