---
id: T0320
owner: "@codex"
session: codex-20261130-a07987
needs: []
branch: task/T0320-head-the-task-editor-with-a-status-icon
worktree: .plan/work/T0320-head-the-task-editor-with-a-status-icon
status: completed
started_at: "2026-11-30T17:40:53Z"
ended_at: "2026-12-01T00:12:03Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 1500.7, input: 230488, output: 44316, cache_read: 30343808, cache_write: 0}
  review: {turns: 1, duration_s: 197.4, input: 36, output: 9106, cache_read: 1202682, cache_write: 77427}
work_duration: 23470.0
review_status: approved
review_round: 1
review_requested_at: "2026-12-01T00:05:11Z"
reviewed_by: "@claude"
review_session: claude-20261201-430034
completion-commit: 5679fc720efb92034d5052d20d02b4a20e6401c8
---
# T0320: Head the task editor with a status icon, restyle its tab strip, and name days as today or with years

## Goals
Head the task editor with the row's status icon beside a medium-weight description, and the status in muted words under it.
Drop the status line from the Status tab, since the heading now shows it.
Set the tab strip apart on a sunken band that stays pinned while a tab scrolls.
Name days in every editor tab as Today, Yesterday, or Tomorrow, else with their year, such as 15 Nov 2026.
Show the exact date and time only in a tooltip.
The approved design is the proposal page in this task's folder; see technical-spec.md.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the proposal page screens Status, Notes, Configuration, and History.
- [x] **[Implement]** Author failing unit and browser tests for the heading, the tab strip, and day names.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [x] **[Implement]** Build the heading, the tab strip styles, and the shared day-name helper.
- [x] **[Verify]**    Run the affected unit tests, task-editor.spec.js, and wireframes.spec.js until they pass.
- [x] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md, the wireframe page, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-11-30] **[Verify]**
  The heading unit and browser checks failed as expected. Date tests, implementation, visual captures, and final verification remain incomplete.

- [2026-12-01] **[Blocked]**
  Unblocked: no external blocker remained. Merge main first for the service worker fix, then continue from the uncommitted failing tests in this worktree.

- [2026-12-01] **[Implement]**
  Added editor-day.js and task-history.js for shared dates, plus index.html, service-worker.js, and generated precache hashes for offline loading.

- [2026-12-01] **[Decided]**
  Size note: History and offline shell changes keep the shared formatter usable throughout the editor and without a network.

- [2026-12-01] **[Visual]**
  Captured and inspected light and dark editor screenshots at 390 and 1280 pixels before and after the change.
  - Screenshots: companion before-*.png and after-*.png.
  - HTTP 200; no browser console, page, or network errors.

- [2026-12-01] **[Implement]**
  Updated design-system.test.js to acknowledge the intentional sticky tab band while retaining all other conformance checks.

- [2026-12-01] **[Doc]**
  Updated the style gallery specimen for the heading and dates; its responsive gallery checks passed.

- [2026-12-01] **[Verify]**
  Fast suite passed 2211 tests; editor and wireframe browser suites passed 48. Markdown lint found five pre-existing changelog issues.

- [2026-12-01] **[Verify]**
  Recorded task outcomes before review.
  - Files touched: 13.
  - Lines touched: 383.
  - Reopenings: 0.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-01] **[Review]**
  Round 1 approved by @claude: Approved.
  - Findings: [review-findings-1.md](T0320-head-the-task-editor-with-a-status-icon/review-findings-1.md).

- [2026-12-01] **[Verify]**
  Merged main and regenerated cache hashes. The fast suite found one existing mainline wireframe address punctuation failure.

- [2026-12-01] **[Verify]**
  The merged editor, wireframe, sharing, and shell browser suites passed 90 tests; the cache and task validations passed.

- [2026-12-01] **[Complete]**
  Task completed successfully.

