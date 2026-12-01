---
task: T0338
round: 1
verdict: rejected
blocking: 4
reviewer: "@giova"
reviewed_at: 2026-12-01T11:16:39Z
---
# Review Findings: Task T0338 (Round 1)

Reviewed by Claude at the owner's request, against foods-proposal.html and technical-spec.md.
Checked live on the task worktree at 390 and 1280 px with four foods, one without units.

## Summary

The rows, the add bar, the menu, and the zero-unit format mostly follow the design, but four defects remain.

## Defects

- **Blocking:** The empty-state food icon renders as a solid black shape.
  `spriteIcon(doc, 'food', 'empty-state__icon')` replaces the `icon` base class, so the glyph gets `fill: black` and no stroke.
  Pass `'icon empty-state__icon'`, as other empty states do, and add a test that the icon has no fill.
- **Blocking:** The no-match state shows the food icon; the design shows only 'No food matches "{{text}}".' and "Press Add to create it."
- **Blocking:** The add bar's field is `type="search"`, so the browser draws its own clear button inside it.
  The task add bar uses `type="text"`; use the same control so both add bars look and behave alike.
- **Blocking:** `.foods-add-block .add-bar + .info-line { display: flex; }` shows the count on phones.
  The task add bar hides its info line on compact layouts, and the proposal's phone screens show none; remove the override.

## Out of Scope

- The food editor still has Save, Cancel, stacked labels, and per-field unit rows.
  That is T0339's scope, which waits for this task; do not change the editor here.

## Required Rework

- Fix the four defects above, with unit or browser tests for each.
- Recapture the after screenshots at 390 and 1280 px, light and dark, for Foods, No match, and Empty.
