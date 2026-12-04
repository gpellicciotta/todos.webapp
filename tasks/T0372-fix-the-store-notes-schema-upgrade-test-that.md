---
id: T0372
owner: "@claude"
session: claude-20261204-9fd9c1
needs: []
branch: task/T0372-fix-the-store-notes-schema-upgrade-test-that
worktree: .plan/work/T0372-fix-the-store-notes-schema-upgrade-test-that
status: active
started_at: "2026-12-04T08:25:30Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 95.9, input: 24, output: 3819, cache_read: 542812, cache_write: 41329}
review_status: pending
review_round: 1
review_requested_at: "2026-12-04T08:27:18Z"
---
# T0372: Fix the store-notes schema upgrade test that still expects database version 7 after the move to 8

## Goals
Fix the store-notes schema upgrade test that still expects database version 7 after the move to 8.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0372.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-04] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-04] **[Verify]**
  Proved the stale version 7 assertion fails, fixed it to 8, and passed all 2403 unit tests.
  - Proof in validation-proof.md.

- [2026-12-04] **[Verify]**
  Recorded task outcomes.
  - Files touched: 1.
  - Lines touched: 2.
  - Reopenings: 0.

- [2026-12-04] **[Review]**
  Round 1 requested (mode: agent).

