---
task: T0380
round: 1
verdict: rejected
blocking: 1
reviewer: "@giova"
reviewed_at: 2026-12-06T19:19:03Z
---
# Review Findings: Task T0380 (Round 1)

Reviewed by Claude at the owner's request, against the T0375 Status wireframes and the Status Tab rules.
Merged main into the branch first (8161928, 1b5db89), resolving task-editor.spec.js, CHANGELOG.md, and the service worker.
After the merge, all 2475 unit tests pass, and 41 of 42 tests in task-editor.spec.js and task-history.spec.js pass.
The kcal goal test at task-editor.spec.js:1061 failed once, then passed twice alone; it looks flaky, not caused by this task.
Ran the app in local mode at 360, 390, and 1280 px, in light and dark, with a daily kcal limit, a weekly time goal, and a weekly 3-checks goal.
Connected mode, which reads past periods from the service, was not tried by hand.

## Summary

Period navigation matches the design: `‹`, the one-line title, `›`, and `Today`.
Titles read "Today, Tue 17 Nov", "This week, 16 – 22 Nov", "Mon 16 Nov", and "9 – 15 Nov".
`‹` disables at the oldest period, and focus moves to `›`; after `Today`, focus moves to `‹`.
Past verdicts read right, such as "Completed: reached on Fri 13 Nov." and "Ended 120 kcal over the limit.", with the orange box.
Select, Remove, and Done work, the Total line is gone, and nothing scrolls sideways.

## Defects

- **Blocking:** The entries keep the old record layout instead of the quick entry row the wireframe draws.
  The spec asks for rows "matching quick entry"; see the Yesterday and Select several states.
  Today each row stacks "09:00 · You", an indented value, and the comment, with a rule down the left and no dividers.
  The value sits about 11 px right of the time above it, so the two lines do not share a left edge.
  - Use the wireframe row: the time in its own column, then the value with the comment below, then the Remove icon.
    Separate rows with dividers; in Select mode, the checkbox comes first.
    Leave room for T0382's Edit icon before Remove.
  - Quick entry draws the same row in T0378 (`.entries` and `.entry`); share one row with it rather than building a second.
  - Add geometry checks at 390 and 1280 px: the time column, the value left edge, and the Remove icon's optical edge.
