---
task: T0390
round: 1
verdict: rejected
blocking: 1
reviewer: "@giova"
reviewed_at: 2026-12-06T18:28:51Z
---
# Review Findings: Task T0390 (Round 1)

Reviewed by Claude at the owner's request.
Merged main into the branch first (229ed91), resolving task-list.js and CHANGELOG.md, and bumping the service worker.
After the merge, all 2467 unit tests and 124 browser tests in the five affected specs pass.
Ran the app at 360, 390, and 1280 px, in light and dark, by pointer and keyboard.

## Summary

Links work on every surface the spec names: task rows, the editor header, Status and History comments, and both list views.
No anchor nests inside another, and the page never scrolls sideways.
A click on a link opens only the link; a click elsewhere in the row opens the editor.
`[label](url)` stays literal, and `javascript:` stays text.
Tab reaches each link with a focus ring, and `x` still works on the row.
One keyboard defect remains: links hidden by truncation still take focus.

## Defects

- **Blocking:** Tab reaches links cut off by the row's two-line clamp or the header's one-line ellipsis.
  Focusing one scrolls the clipped text, and it stays scrolled after focus leaves.
  - At 390 px, a long task row then shows only half a line of a link, without the start of the description.
  - In the editor header, at 390 and 1280 px, the title shows only a link's underline.
  - Never let clipped text scroll, for example with `overflow: clip`.
  - Show a focused link: while focus is inside a row description or the header, show the full text.
    Restore the truncation when focus leaves.
  - Add browser tests at 390 and 1280 px that tab through a long description with four links.
    Assert that each focused link is visible, and that the text is unscrolled after focus leaves.
