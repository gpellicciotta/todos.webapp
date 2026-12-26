---
id: T0466
owner: "@claude"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-26T19:14:54Z"
ended_at: "2026-12-26T19:17:05Z"
review: agent
preview: none
protocol: standard
review_status: approved
review_round: 1
review_requested_at: "2026-12-26T19:15:51Z"
reviewed_by: "@claude"
review_session: claude-20261226-a971b3
completion-commit: ef19eab72449f55dc573efe410c747170f2bc6b5
---
# T0466: Split the wireframe Calendar day grouping test, which runs close to its 30 s limit and blocked the v1.6.0 release

## Goals
The Calendar day grouping test of the wireframes takes about 25 s in one test and hits the 30 s limit under load.
It stopped the local checks of the v1.6.0 release.
Give each theme and state its own test, with every check kept.

## Task Execution Steps
- [x] **[Implement]** Split the test per theme and state, keeping every assertion.
- [x] **[Verify]**    Run the split tests and lint, and compare the durations.
- [x] **[Doc]**       Update CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-26] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-26] **[Implement]**
  Moved the theme and state loops outside the test; every assertion stays.

- [2026-12-26] **[Doc]**
  Added the CHANGELOG entry.

- [2026-12-26] **[Verify]**
  Recorded task outcomes; eight tests pass, the slowest in 5.9 s.
  - Files touched: 1.
  - Lines touched: 17.
  - Reopenings: 0.

- [2026-12-26] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-26] **[Review]**
  Round 1 approved by @claude: Approved.
  - Findings: [review-findings-1.md](T0466-split-the-wireframe-calendar-day-grouping-test-which/review-findings-1.md).

- [2026-12-26] **[Complete]**
  Task completed successfully.

