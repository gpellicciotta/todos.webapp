---
id: T0464
owner: "@claude"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-26T16:05:46Z"
ended_at: "2026-12-26T17:41:01Z"
review: agent
preview: none
protocol: standard
review_status: approved
review_round: 1
review_requested_at: "2026-12-26T17:10:28Z"
reviewed_by: "@claude"
review_session: claude-20261226-2464c7
completion-commit: ef0ff05b549d631382bb670f067e73aac0e23e03
---
# T0464: Make the wireframe phone link test and the microphone hover test pass reliably on the Linux CI machine

## Goals
Two end-to-end tests fail on the Linux CI machine and block the Pages deployment.
The wireframe phone link test expects half of the preview in view, which depends on the system font.
The microphone test reads the resting fill while the hover fade still runs.
Make both check the behavior itself, without retries or longer waits.

## Task Execution Steps
- [x] **[Verify]**    Reproduce both failures locally with a wider font and a slowed fade.
- [x] **[Implement]** Check the scroll position, and end running fades before reading fills.
- [x] **[Verify]**    Confirm both tests pass under the conditions that broke them.
- [x] **[Verify]**    Run unit tests, lint, the service worker check, and the full end-to-end suite.
- [x] **[Doc]**       Update CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-26] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-26] **[Verify]**
  Recorded task outcomes; both tests pass under the font and fade that broke them.
  - Files touched: 2.
  - Lines touched: 63.
  - Reopenings: 0.

- [2026-12-26] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-26] **[Review]**
  Round 1 approved by @claude: Approved.
  - Findings: [review-findings-1.md](T0464-make-the-wireframe-phone-link-test-and-the/review-findings-1.md).

- [2026-12-26] **[Implement]**
  Checked the scroll position instead of the preview share, and ended running fades before reading fills.

- [2026-12-26] **[Doc]**
  Added the CHANGELOG entry; the earlier line count was wrong, the tests changed 9 lines.

- [2026-12-26] **[Verify]**
  Stressed the microphone test after two uncaptured failures in review: 33 finished runs passed, none failed.

- [2026-12-26] **[Complete]**
  Task completed successfully.

