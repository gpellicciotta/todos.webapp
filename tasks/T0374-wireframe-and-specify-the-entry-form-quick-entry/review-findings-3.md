---
task: T0374
round: 3
verdict: rejected
blocking: 3
reviewer: "@giova"
reviewed_at: 2026-12-06T14:20:45Z
---
# Review Findings: Task T0374 (Round 3)

Reviewed by Claude at the owner's request; the owner checked the narrow forms on a phone.
Amount, Food, and Reading are accepted: Log sits next to the number field.

## Defects

- **Blocking (owner):** In Times (Run) and Time spent, Log is not aligned with the hour and minute fields, the label, and the units.
  Claude's Chromium and Firefox captures at 360, 375, and 390 px look aligned, so the owner's device shows what the captures miss.
  The cause is likely the layout itself: the round 3 CSS reorders flex children with `order` and centers Log alone with `align-self`.
  - Build each form line as one flex or grid row: label, fields, units, and Log as children of the same row container.
  - Give that row one `align-items` rule; drop the `order` reshuffling and per-item `align-self` on Log.
  - Let the duration parts wrap as a group only, never Log on its own, down to 360 px and at 200% text zoom.
  - Assert with geometry.js that label, inputs, units, and Log share one center line within 1 px, at 360, 390, and 1280 px.
    Cover Times, Time spent, Amount, Reading, Food Quantity, and the edit rows.
- **Blocking (owner screenshot, cause found):** The owner's phone frame is a few pixels narrower than 390 px.
  The Time spent line then no longer fits: "Time spent" breaks onto two lines and "min" drops below its field.
  Label, fields, units, and Log need about 345 px; quick entry is about 310 px wide on a 360 px phone.
  - Never break a label, and never separate a unit from its field (`white-space: nowrap`, unit and field in one group).
  - Make the fields, units, and Log one non-wrapping group beside the label, pushed to the end.
  - When the label and that group do not fit on one line, the whole group moves to the next line, right-aligned,
    under a label that keeps one line; use flex wrapping, not a viewport media query.
  - Check it at 340, 360, 375, and 390 px, and with the wireframe's phone frame at every one of those page widths.
- **Blocking (owner, global rule):** Add a rule to Layout and Alignment Rules in visual-style-guide.md:
  - Items that sit side by side in one row always share one row container, a flex or grid layout, with one alignment rule.
  - Single-line controls, their labels, units, and buttons align on a shared center line.
  - Rows holding a control that grows, such as a `textarea`, keep the existing top-alignment rule.
  - Never position row items with `order` swaps, offsets, or per-item margins to fake alignment.
  - Browser specs assert the shared line with geometry.js.
