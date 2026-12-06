---
task: T0374
round: 3
verdict: rejected
blocking: 2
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
- **Blocking (owner, global rule):** Add a rule to Layout and Alignment Rules in visual-style-guide.md:
  - Items that sit side by side in one row always share one row container, a flex or grid layout, with one alignment rule.
  - Single-line controls, their labels, units, and buttons align on a shared center line.
  - Rows holding a control that grows, such as a `textarea`, keep the existing top-alignment rule.
  - Never position row items with `order` swaps, offsets, or per-item margins to fake alignment.
  - Browser specs assert the shared line with geometry.js.
