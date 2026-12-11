---
id: T0434
owner: "@claude"
session: claude-20261211-423cd6
needs: []
branch: task/T0434-show-pulsing-skeleton-placeholders-instead-of-the-spinner
worktree: .plan/work/T0434-show-pulsing-skeleton-placeholders-instead-of-the-spinner
status: completed
started_at: "2026-12-11T08:29:51Z"
ended_at: "2026-12-11T13:53:16Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 6, duration_s: 3234.9, input: 192447, output: 46216, cache_read: 15453310, cache_write: 290797}
work_duration: 14826.7
review_status: approved
review_round: 2
review_requested_at: "2026-12-11T11:42:25Z"
reviewed_by: "@gpellicciotta"
completion-commit: eb0b18864abd5bd65ef9532c5850c3aa55445391
---
# T0434: Show pulsing skeleton placeholders instead of the spinner while views and editor panels load

## Goals
Show pulsing skeleton placeholders instead of the spinner while views and editor panels load.
Follow the wireframes and specification that T0433 gets approved.

## Task Execution Steps
- [x] **[Implement]** Add failing unit and browser tests for the skeletons.
- [x] **[Verify]**    Confirm the new tests fail before the implementation.
- [x] **[Implement]** Replace the shared loading indicator with the specified skeletons.
- [x] **[Verify]**    Run unit tests, lint, the service worker check, and browser tests.
- [x] **[Visual]**    Compare before and after screenshots at 390 and 1280 px.
- [x] **[Doc]**       Update the specification and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Verify]**
  New skeleton tests fail before the implementation.
  - Vitest: 15 failed, 226 passed.
  - Playwright: 7 failed.

- [2026-12-11] **[Implement]**
  Replaced the spinner with app-local pulsing skeletons in views and editor panels, per T0433's approved decisions.
  - New src/js/ui/skeleton.js builds the shapes.
  - Switching editors: previous panel inert 300 ms, then skeleton.

- [2026-12-11] **[Doc]**
  Size note: 14 counted files, about 740 lines; undeclared tokens.css and index.html for the token and module preload.

- [2026-12-11] **[Verify]**
  Unit, lint, service worker check, and full browser suite pass; see validation-proof.md.
  - Vitest: 93 files, 2744 passed.
  - Playwright full suite: 592 passed.
  - ESLint and check-sw-version: exit 0.

- [2026-12-11] **[Visual]**
  Captured before and after screenshots at 390 and 1280 px; skeletons match the T0433 wireframe.
  - Before: [stats 1280](T0434-show-pulsing-skeleton-placeholders-instead-of-the-spinner/before-loading-stats-1280.png)
  - After: [stats 1280](T0434-show-pulsing-skeleton-placeholders-instead-of-the-spinner/after-loading-stats-1280.png)
  - All pairs: [validation-proof.md](T0434-show-pulsing-skeleton-placeholders-instead-of-the-spinner/validation-proof.md#screenshots)

- [2026-12-11] **[Review]**
  Open question: Stats and Recycle bin rows land below their placeholders, under the toolbar or info line.
  - Stats search placeholder lands on the search field.

- [2026-12-11] **[Verify]**
  Recorded task outcomes.
  - Files touched: 14.
  - Lines touched: 742.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 rejected by @gpellicciotta: Land the first placeholder row on the first real row in Stats and the Recycle bin.
  - Findings: [review-findings-1.md](T0434-show-pulsing-skeleton-placeholders-instead-of-the-spinner/review-findings-1.md).

- [2026-12-11] **[Implement]**
  Round 1 rework: Stats and Recycle bin skeletons keep the room of their heads, so the first placeholder row lands on the first real row.
  - Static text shows as transparent text bars.
  - Wireframe gains the Stats head and a bin state.

- [2026-12-11] **[Verify]**
  Rows land within 1 px at 390 and 1280 px; unit, lint, SW check, and affected browser suites pass.
  - Red: 2 unit and 2 e2e failures before.
  - Vitest: 2755 passed; Playwright: 183 passed.

- [2026-12-11] **[Doc]**
  Size note: rework touched undeclared recycle-bin.js, stats.js, ui-wireframes.html, and wireframes.spec.js; 17 counted files, 897 lines.

- [2026-12-11] **[Verify]**
  Recorded task outcomes.
  - Files touched: 17.
  - Lines touched: 897.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 2 approved by @gpellicciotta: Skeleton rows now land on the real rows in Stats and the Recycle bin.

- [2026-12-11] **[Verify]**
  Merged commit b98b264b passes unit tests, lint, and the service worker check after the round 2 approval.
  - Vitest: 94 files, 2755 passed.

- [2026-12-11] **[Complete]**
  Task completed successfully.

