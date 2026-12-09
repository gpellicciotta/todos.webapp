---
task: T0378
round: 1
verdict: rejected
blocking: 1
reviewer: "@giova"
reviewed_at: 2026-12-06T17:47:11Z
---
# Review Findings: Task T0378 (Round 1)

Reviewed by Claude at the owner's request, before handing it to the owner.
Ran the app from the worktree with Time, Amount (repetitions), Reading (kg), and kcal tasks.
Checked 340, 360, 375, 390, 600, and 1280 px, in light and dark, by pointer and keyboard.
The task's tests pass again: 37 unit tests and 8 browser tests.

## Summary

The form matches the Entry Form rules at every width: Log ends the value line, and Comment follows below.
The value group wraps below its label as a whole, and the page never scrolls sideways.
Keyboard paths work: focus starts on the first field, and Escape returns it to the status button.
The 12-hour warning sends focus to Log anyway, and Change back to Hours.
Log stays disabled until a value is filled; Reading prefills and enables it, as specified.
Edit opens read-only, as the task allows until T0382.
One wrapping defect remains in the new entries list.

## Defects

- **Blocking:** An entry's value breaks inside itself: "40 / repetitions" at 360 px, and "1 h 10 / min" at 340 px.
  The owner's rule is that labels and units never wrap.
  Comments also wrap after one or two words, since the value column is only about 90 px wide.
  - Keep each value and its unit on one line from 360 px up, even with a 20-character unit, without touching the icons.
  - On a narrow form, the value and comment may move below the time, spanning up to the icons.
    The comment then wraps across that full width.
  - Update the Quick entry wireframe states and ui-design.md to match.
  - Add a geometry test at 360 px with a long unit and comment; show it red in validation-proof.md first.

## Nits

- The read-only edit form shows a border only on the focused field, so Minutes and Comment look like plain text.
- validation-proof.md has no red phase; the fix for the defect above should show one.
