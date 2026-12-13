---
task: T0449
round: 2
verdict: rejected
blocking: 1
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-12T12:09:52Z
---
# Review Findings: Task T0449 (Round 2)

## Summary
The round 1 defect is fixed: a duplicate unit name now shows its error on the changed unit and saves nothing.
Lint, 2,826 unit tests, and 33 foods browser tests pass after merge `c2bb0e9a`.
One alignment defect remains in the unit error lines.

## Defects
1. **[Blocking] Unit error text starts 13 px left of the text inside its field**
   - Owner rule: all text that relates to an editable field starts where the text inside the field starts.
   - Measured at 390 and 1280 px: Unit name text starts at x=57, its error text at x=44.
     The kcal error is 13 px off in the same way.
   - Cause: the design system insets message lines by `--_field-text-inset` only for children of `.field`.
     The unit inputs and their `.field__error` spans sit in `.food-units__unit` and `.food-units__kcal`, which are not `.field`.
   - Fix: give the unit error lines the same inline padding as the field text, `var(--space-3) + var(--border-width)`.
     Prefer reusing `--_field-text-inset` over a new magic number.
   - Check the units-wide error line (`unitsError`) too, if it relates to one field.
   - Test: assert in the duplicate unit browser test, at both widths, that the error text starts where the field text starts.
     Measure the text with a range box, not the element box, within 1 px.
