---
task: T0423
round: 1
verdict: rejected
blocking: 3
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-11T07:40:07Z
---
# Review Findings: Task T0423 (Round 1)

## Summary
Reviewed commit `9d32bf7b` on branch `task/T0423-sort-the-recurring-tasks-of-the-stats-view`, live at 390 and 1280 px.
Light and dark themes were checked, by pointer and keyboard.
Sorting, the info line, accessible names, focus, search, and session memory all work; keep them.
The sortable column headers on wide lists are good; keep them.
Three changes remain: the narrow sort control, the direction glyph, and the merge with `main`.

## Defects
1. **[Blocking] Narrow lists sort through a select and a direction button**
   - The owner wants sorting on a phone to go through an overflow menu, a vertical three-dot icon button.
   - Replace the `Sort by` select and the direction button with that menu, below 40rem of list width.
   - Follow the view actions button of the App Shell in `ui-design.md`:
     - It sits in the top bar before the account button, named "Stats actions".
     - It shows only while the list has no column headers; wide lists keep the headers alone.
   - The menu holds two radio groups, so the current order shows as checked:
     - Sort by: Task, Last 12, Completion rate, and Streak.
     - Order: two items named as in the sort table, such as "Weakest first" and "Strongest first".
   - Choosing an item applies it at once and closes the menu; focus returns to the menu button.
   - A new key starts ascending, as with the headers.
   - The info line keeps naming the active order.
2. **[Blocking] The sort direction shows a chevron, not an arrow**
   - `ui-design.md` says the active header shows an arrow; the code rotates `chevron-down` instead.
   - A chevron reads as a dropdown when descending and as "collapse" when ascending.
   - Add an arrow to `src/img/icons.svg`, such as Lucide `arrow-down` (`M12 5v14` and `m19 12-7 7-7-7`).
     Rotate it for ascending, as now, on the active header and in the wireframes.
3. **[Blocking] The branch conflicts with `main`**
   - T0431 (`87f85af1`) changed `src/js/views/stats.js` and `tests/unit/stats.test.js` for view readiness.
   - T0422 also changes the Stats view; merge `main` again if it lands first.
   - Merge `main` and keep both changes:
     - T0431's `first`, `settleFirst`, `within`, and `idle` behavior.
     - This task's order, `draw(read)`, and sort controls.
   - Resolve `CHANGELOG.md` and the service worker `VERSION`, then run `node scripts/check-sw-version.mjs --update`.

## Required Changes
- Update the Stats section of `docs/specs/ui-design.md` and the Stats wireframes, with an open menu state at 390 px.
- Cover the menu by pointer and keyboard at 390 px, and its absence at 1280 px, in `tests/e2e/stats.spec.js`.
- Assert the arrow glyph on the active header, for example by its `use` reference.
- Run `node scripts/sync-wireframe-icons.mjs` if the wireframes copy the sprite.
- Rerun the unit, lint, service worker, and affected browser suites after the merge.
- Recount the size after the merge.

Review by Claude at the owner's request.
