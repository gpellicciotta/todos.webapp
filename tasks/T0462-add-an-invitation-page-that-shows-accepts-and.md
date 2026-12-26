---
id: T0462
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-26T12:10:28Z"
ended_at: "2026-12-26T14:12:03Z"
review: human
preview: none
protocol: standard
review_status: approved
review_round: 1
review_requested_at: "2026-12-26T12:52:21Z"
reviewed_by: "@gpellicciotta"
completion-commit: 89d098ed4fa14cf6a46feae8948616b192814a78
---
# T0462: Add an invitation page that shows, accepts, and denies a list invitation, signing in on the way

## Goals
An invitation email should lead into the app instead of to JSON.
Add `#/invitations/:invitationId?otp=...`, which shows who shares which list in which role, with Accept and Deny.
A signed-out recipient signs in and returns to the same invitation.
Accepting syncs and opens the list; denying confirms.
Expired, answered, and wrong-account invitations each explain what to do next.

## Task Execution Steps
- [x] **[Implement]** Add unit and end-to-end tests for the page, its states, and the sign-in return.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Add the view, its route, and the sign-in return address.
- [x] **[Verify]**    Run unit tests, lint, the service worker check, and the affected end-to-end tests.
- [x] **[Visual]**    Capture the page before and after, at 390 and 1280 px, in both themes.
- [x] **[Doc]**       Update the requirements, the UI design, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-26] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-26] **[Review]**
  Review raised from agent to human.

- [2026-12-26] **[Decided]**
  Sent a device connected to another account to Settings, since switching without Disconnect would mix two accounts' data.

- [2026-12-26] **[Decided]**
  Added the invitation screen to the wireframes, as every other view has one.

- [2026-12-26] **[Visual]**
  Captured the page [before](T0462-add-an-invitation-page-that-shows-accepts-and/before-390-light.png) and [after](T0462-add-an-invitation-page-that-shows-accepts-and/after-390-light.png); all captures are in [validation-proof.md](T0462-add-an-invitation-page-that-shows-accepts-and/validation-proof.md).

- [2026-12-26] **[Verify]**
  Seven slow end-to-end tests exceed their time limits here, equally on the old code; see [validation-proof.md](T0462-add-an-invitation-page-that-shows-accepts-and/validation-proof.md).
  - Files touched: 17.
  - Lines touched: 182.
  - Reopenings: 0.

- [2026-12-26] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-26] **[Review]**
  Round 1 approved by @gpellicciotta: OK, with the inbox wireframe updated to show an invitation.

- [2026-12-26] **[Complete]**
  Task completed successfully.

