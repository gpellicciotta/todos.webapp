---
task: T0343
round: 1
verdict: rejected
blocking: 2
reviewer: "@giova"
reviewed_at: 2026-12-01T15:01:07Z
---
# Review Findings: Task T0343 (Round 1)

Reviewed by Claude as the owner's first reviewer, live on the task worktree at 390 px (touch) and 1280 px.

## Verified

- Alt+Down, Alt+Up, Alt+Home, and Alt+End move a unit, save at once, and keep the focus in the moved row's input.
- The live region reads "Moved A baked to position 2 of 3."; the catalogue row follows the new order.
- Dragging the third unit's handle above the first saves the new order at 1280 px.
- The column headings stay over their inputs; no console errors.

## Blocking

1. **Phones cannot find or hit the handle.**
   On a touch device without hover, the handle stays `visibility: hidden` until an input in the row has focus.
   Its box is 20 × 32 px, below the 44 px `--target-min` of the Accessibility Rules.
   Fix: show the handle on every saved row on `(hover: none)` devices.
   Give it a `--target-min` hit area, grown with `::after` if the gutter stays narrow, so rows keep their height.
   Test: at 390 px with touch, each saved row's handle is visible and its hit area is at least 44 × 44 px.
2. **The drag does not look like the list rows' drag.**
   The style guide's Manual ordering lifts the dragged row to `--elevation-2` and draws a signal line where it lands.
   Here the dragged row only gets a surface ground, and it overlaps the row below.
   The drop spot is a `--color-text` border on the row, which also shifts the rows by a border width.
   Fix: reuse the task row's drag look: `--elevation-2` and `--radius-card` on the dragged row.
   Draw a `--color-primary` line of `--border-width-strong` from `::before`, as `.task-row[data-drop]` does, so nothing shifts.
   Test: during a drag at 1280 px, the dragged row has a box shadow, and the rows' top edges match their pre-drag positions.

## Evidence

- Phone, no handle visible: [t0343-editor-390.png](t0343-editor-390.png).
- Mid-drag at 1280 px: [t0343-drag-1280.png](t0343-drag-1280.png).
