---
task: T0340
round: 2
verdict: rejected
blocking: 1
reviewer: "@giova"
reviewed_at: 2026-12-01T18:13:08Z
---
# Review Findings: Task T0340 (Round 2)

The owner found this while reviewing round 2; Claude reproduced it live at 390 px (touch) and 1280 px.
Round 1's findings are fixed: the band reaches both edges, suggestions show unit kcal, and Amount is right-aligned.

## Blocking

1. **The suggestion list stays open after a food is chosen.**
   Choosing a food by click or tap fills Food with "Potatoes", but the listbox stays visible.
   It stays visible after Tab moves the focus to Unit, and after clicking Unit.
   Choosing with ArrowDown and Enter closes it, so only the pointer path and focus loss miss the close.
   Fix: close the list, and set `aria-expanded="false"` and clear `aria-activedescendant`, when:
   - an option is chosen by click or tap;
   - the focus leaves the Food field and its list, for any reason;
   - Escape is pressed, keeping the typed text.
   A press on an option must not blur-close the list before the choice lands; use `pointerdown` with `preventDefault`, or check `relatedTarget`.
   Tests, in both forms at 390 and 1280 px:
   - Unit: clicking an option closes the list and fills Food, Unit, and the sum.
   - Unit: Tab from Food to Unit closes an open list; Escape closes it and keeps the text.
   - Integration: in quick-log-food.spec.js and task-editor.spec.js, after tapping Potatoes the listbox is hidden.
     Then Unit takes the focus with one Tab.
   See [review-2-dropdown-1280.png](review-2-dropdown-1280.png).
