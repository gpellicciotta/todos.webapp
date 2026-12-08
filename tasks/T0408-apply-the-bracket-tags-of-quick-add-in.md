---
id: T0408
owner: "@claude"
session: claude-20261208-ad93ed
needs: []
branch: task/T0408-apply-the-bracket-tags-of-quick-add-in
worktree: .plan/work/T0408-apply-the-bracket-tags-of-quick-add-in
status: completed
started_at: "2026-12-08T17:13:13Z"
ended_at: "2026-12-08T20:02:01Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 596.0, input: 118, output: 29576, cache_read: 6191738, cache_write: 122649}
review_status: approved
review_round: 2
review_requested_at: "2026-12-08T17:23:25Z"
work_duration: 615.1
reviewed_by: "@gpellicciotta"
completion-commit: 287e8859cd319428462328417e574de387664486
---
# T0408: Apply the bracket tags of quick add in the add bar: create recurring tasks, preview and warn, update help

## Goals
Create tasks from the bracket tags in the add bar, including recurring ones, and show the preview and warnings.
Describe the syntax with examples in the help, and warn with a toast about tags left as text. Spec: [technical-spec.md](T0408-apply-the-bracket-tags-of-quick-add-in/technical-spec.md).
Size estimate: 9 files, 400 lines
Size note: the help prose must match the shipped syntax, so it merges with the add bar change.

## Task Execution Steps
- [x] **[Implement]** Author failing add-bar unit tests and the Playwright scenario for tags.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Pass the recurrence to the stores and show preview and warnings.
- [x] **[Verify]**    Run unit tests and the Playwright spec at 390 and 1280 px.
- [x] **[Doc]**       Update the help docs, screenshot request, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to human.

- [2026-12-08] **[Implement]**
  Passed recurrence to stores via newTaskInput; added preview, warning lines, and one toast; touched quick-add.js, CSS, and capture script beyond declared files.

- [2026-12-08] **[Verify]**
  Ran full vitest, Playwright specs at 390 and 1280 px, eslint, and SW check; all green.
  - Screenshot add-task.png needs a human capture.

- [2026-12-08] **[Doc]**
  Rewrote the syntax help in getting-started, faq, and welcome; added the changelog bullet; screenshot needs a human capture.

- [2026-12-08] **[Verify]**
  Recorded task outcomes.
  - Files touched: 13.
  - Lines touched: 386.
  - Reopenings: 0.
  - Size note: undeclared quick-add.js, CSS, scripts, SW files.

- [2026-12-08] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-08] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-08] **[Review]**
  Round 2 approved by @gpellicciotta.

- [2026-12-08] **[Complete]**
  Task completed successfully.

