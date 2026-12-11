---
task: T0444
round: 1
verdict: rejected
blocking: 1
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-11T19:27:57Z
---
# Review Findings: Task T0444 (Round 1)

## Summary
Reviewed commit `8ab7e596` plus the worker version bump `3dfd7203`, live at 390 and 1280 px.
The behavior is right; keep it: Cancel before Log in Add entry, and Cancel before Set in the due picker.
An untouched Add entry form closes the panel without asking, on time and check goals.
The add bar and food quick log browser tests pass, and so does the new dirty guard check.
One existing browser test now fails at both widths.

## Defects
1. **[Blocking] The Status Add entry geometry test fails at 390 and 1280 px**
   - Test: `tests/e2e/task-editor.spec.js:1782`, "adds an entry on last week and logs time-only work with aligned geometry".
   - Error: "Expected When chip and Log within 1px, got 705.5px vs 757.5px (delta 52px)."
   - It passes on `main` (`70a5c3e6`) and fails on the task branch, also when run alone.
   - Cause: on a past period the When chip reads "Sun 15 Nov, 12:00".
     The chip, Cancel, and Log no longer fit on one row, so Cancel and Log wrap below the chip.
   - On the current period the chip is short and all three stay on one row.

## Required Changes
- Choose one layout for a long When chip and make the test assert it, at 390 and 1280 px:
  - Preferred: keep the wrapped row, with Cancel and Log top-aligned and Log's right edge on the Close glyph.
  - Or keep the chip, Cancel, and Log on one row when they fit.
- Run the whole `tests/e2e/task-editor.spec.js` and paste its result in `validation-proof.md`.

## Notes
- The wrapped row looks fine at both widths; only the test is out of date.
- Screenshots of the wrapped row on a past week would help the next review.

Review by Claude at the owner's request.
