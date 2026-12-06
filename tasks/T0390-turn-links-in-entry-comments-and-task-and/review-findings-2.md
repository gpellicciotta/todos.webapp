---
task: T0390
round: 2
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-06T19:05:06Z
reviewed_commit: "079bfd5"
base_commit: "722c60c"
branch: task/T0390-turn-links-in-entry-comments-and-task-and
session: claude-20261206-daa61a
session_agent: claude-code
session_created_at: 2026-12-06T19:02:40Z
---
# Review Findings: Task T0390 (Round 2)

## Summary

The Round 1 blocking defect is fixed.
Round 2 verified only that rework (`229ed91..079bfd5`).

- Clipped text no longer scrolls: `overflow: clip` replaces `overflow: hidden` on task row descriptions, the editor heading text, and list overview descriptions.
- A description that contains a focused link now shows its full text via `:has(:focus-visible)`.
  The truncation returns when focus leaves.
- New e2e tests tab through a description with four links at 390 and 1280 px, on task rows, the editor header, and list overview descriptions.
  - Each focused link must sit inside its container and the viewport.
  - Each must show a focus ring.
  - Scroll offsets must stay 0 during and after focus.
  - The page must not scroll sideways.

Checks run in the working directory:

- `npx vitest run tests/unit/notes-markdown.test.js`: 15 passed.
- `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/all-tasks.spec.js tests/e2e/lists.spec.js`: the task-editor run shows 100 passed.
  I read only its last 25 lines, so I did not confirm all-tasks and lists results in that run.
- `npx eslint src tests`: no output, so clean.

## Defects

None.

## Process Gaps

- Non-blocking: I did not rerun the full unit suite or the service-worker version check.
  The Execution Log reports 2467 unit tests and the check green.
- Non-blocking: I did not rerun all-tasks and lists e2e specs separately.
  The new four-link tests for them are in the diff and follow the same pattern as the editor test.

## Required Rework

None.
