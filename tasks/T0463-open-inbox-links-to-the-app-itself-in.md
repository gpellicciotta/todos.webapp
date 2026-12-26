---
id: T0463
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-26T13:47:15Z"
ended_at: "2026-12-26T13:58:52Z"
review: agent
preview: none
protocol: standard
review_status: approved
review_round: 1
review_requested_at: "2026-12-26T13:54:43Z"
reviewed_by: "@claude"
review_session: claude-20261226-f758c3
completion-commit: 08306c1d92118689292c91e9a4dece083774daff
---
# T0463: Open inbox links to the app itself in the same tab and refresh the inbox after answering an invitation

## Goals
Invitations now arrive in the inbox (todos.server T0353), but their Open link starts a second copy of the app.
Open notification links to a view of this app in the same tab, in the inbox and in the broadcast banner.
Keep opening every other link in a new tab.
Refresh the inbox after an invitation is answered or found closed, so its notification and the unread count go away at once.

## Task Execution Steps
- [x] **[Implement]** Add unit and end-to-end tests for same-tab links and the inbox refresh.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Open app links in place, and refresh the inbox from the invitation page.
- [x] **[Verify]**    Run unit tests, lint, the service worker check, and the affected end-to-end tests.
- [x] **[Visual]**    Capture the inbox before and after, at 390 and 1280 px.
- [x] **[Doc]**       Update the requirements, the UI design, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-26] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-26] **[Visual]**
  Captured the inbox [before](T0463-open-inbox-links-to-the-app-itself-in/before-390-light.png) and [after](T0463-open-inbox-links-to-the-app-itself-in/after-390-light.png); all captures are in [validation-proof.md](T0463-open-inbox-links-to-the-app-itself-in/validation-proof.md).

- [2026-12-26] **[Verify]**
  Recorded task outcomes after green unit and affected end-to-end tests.
  - Files touched: 8.
  - Lines touched: 102.
  - Reopenings: 0.

- [2026-12-26] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-26] **[Review]**
  Round 1 approved by @claude: The work meets every goal; approved.
  - Findings: [review-findings-1.md](T0463-open-inbox-links-to-the-app-itself-in/review-findings-1.md).

- [2026-12-26] **[Decided]**
  Left one review remark open: an inbox load already underway when an invitation is answered can show its notification for up to 2 more minutes.

- [2026-12-26] **[Complete]**
  Task completed successfully.

