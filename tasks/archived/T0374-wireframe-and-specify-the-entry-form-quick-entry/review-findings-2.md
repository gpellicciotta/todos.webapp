---
task: T0374
round: 2
verdict: rejected
blocking: 1
reviewer: "@giova"
reviewed_at: 2026-12-06T13:33:51Z
---
# Review Findings: Task T0374 (Round 2)

Reviewed by Claude at the owner's request; the owner confirmed all round 1 findings fixed and added one change.
The wireframe tests pass: 11 unit tests and 38 browser tests.

## Summary

Round 1 is fixed. The owner wants the narrow form leaner still.

## Defects

- **Blocking (owner):** On a narrow form, put Log at the right end of the measure's value line, not on a line of its own.
  - Time spent: `Time spent [h] [min] [Log]`; Times quick entry uses the same line.
  - Amount and Reading: `Amount [value] kcal [Log]`, `Weight [76.5] kg [Log]`.
  - Food: `Quantity [1.5] [Log]`, with the kcal sum below, aligned right.
  - Comment follows that line at full width; Enter in Comment still logs.
  - Edits keep Cancel and Save at the end, right-aligned, since two buttons do not fit beside the fields at 390 px.
  - Apply it in the entry form rules, so Status's Add entry follows; the wide form stays as it is.
  - Update ui-design.md Entry Form, the quick entry states, the geometry test, and the 390 px screenshots.
