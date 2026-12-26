---
id: T0465
owner: "@claude"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-26T16:02:11Z"
ended_at: "2026-12-26T17:45:22Z"
review: agent
preview: none
protocol: standard
review_status: approved
review_round: 1
review_requested_at: "2026-12-26T17:10:23Z"
reviewed_by: "@claude"
review_session: claude-20261226-f6029a
completion-commit: ef0ff05b549d631382bb670f067e73aac0e23e03
---
# T0465: Stop menus and popovers stretching to the window height on iPhones up to iOS 18, and keep account menu icons visible.

## Goals
On an iPhone 13 mini with iOS 18, the account menu fills the window and its rows grow to about twice their height.
WebKit 18 resolves the platform's `height: fit-content` of a grid popover to the window height.
Give menus and popovers the height of their content.
Let the account menu scroll in a low window, and keep its icons from going blank when it opens.
Rows keep the 44 px minimum target.

## Task Execution Steps
- [x] **[Implement]** Add tests for content height, a low window, and icons that stay in place.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Set the content height, cap the account menu, and keep unchanged nodes.
- [x] **[Verify]**    Run unit tests, lint, the service worker check, and the full end-to-end suite.
- [x] **[Visual]**    Capture the menu in WebKit 18.2 before and after at iPhone 13 mini size.
- [x] **[Doc]**       Update the style guide and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-26] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-26] **[Visual]**
  Captured the menu in WebKit 18.2 [before](T0465-tighten-menu-rows-to-36-px-scroll-menus/before-mini.png) and [after](T0465-tighten-menu-rows-to-36-px-scroll-menus/after-mini.png).

- [2026-12-26] **[Decided]**
  Kept 44 px rows: the loose look came from stretching, not from the row height.

- [2026-12-26] **[Verify]**
  Recorded task outcomes after green unit and end-to-end tests.
  - Files touched: 7.
  - Lines touched: 85.
  - Reopenings: 0.

- [2026-12-26] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-26] **[Review]**
  Round 1 approved by @claude: The work meets every goal.
  - Findings: [review-findings-1.md](T0465-tighten-menu-rows-to-36-px-scroll-menus/review-findings-1.md).

- [2026-12-26] **[Implement]**
  Set the content height, released the end edge, capped the account menu, and kept unchanged nodes.

- [2026-12-26] **[Doc]**
  Updated the style guide and CHANGELOG.md.

- [2026-12-26] **[Complete]**
  Task completed successfully.

