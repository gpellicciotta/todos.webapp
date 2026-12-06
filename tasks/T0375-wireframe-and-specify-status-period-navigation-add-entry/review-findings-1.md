---
task: T0375
round: 1
verdict: rejected
blocking: 1
reviewer: "@giova"
reviewed_at: 2026-12-06T15:48:45Z
---
# Review Findings: Task T0375 (Round 1)

Reviewed by Claude at the owner's request, against T0374's design folder, its shots, and technical-spec.md.
Checked every Status state and History at 390 and 1280 px; the wireframe tests pass (13 unit, 47 browser).
The branch now has main merged (5a1c69d), with T0389; the CHANGELOG.md conflict is resolved.

## Summary

Period navigation, the progress box with its verdict, Select, the verdict warning, the actions, and History's Edit entries match the design.
Rows align on shared center lines, as the new rule asks.
One placement defect remains, caused by applying quick entry's narrow Log rule to Status as written.

## Defects

- **Blocking:** In Status Add entry, Log sits in the middle of the form, before Time spent, Comment, and When.
  Seen on the narrow form in Adding an entry (Log on the Quantity line), Time without checking off, and Last week (Log on the Time spent line).
  A user would reach Log before choosing When.
  - Rule: Log ends the form's last single-line row.
    Quick entry's last single-line row is the value line, so it keeps `Time spent [h] [min] [Log]` with Comment below.
    Status Add entry's last row is When, so it reads `When [Mon 16 Nov, 12:00 ▾] [Log]`.
  - The When row follows the same rules as the value line: one row container, a shared center line, and the whole group wraps below the label when it does not fit.
  - Edits keep Cancel and Save on their own line at the end, as today.
  - Update ui-design.md Entry Form to state the rule for both forms, the wireframe states, the geometry tests, and the 390 px screenshots.
