---
id: T0458
owner: "@claude"
session: claude-20261213-60e311
needs: []
branch: task/T0458-split-the-shr-9-wireframe-geometry-test-so
worktree: .plan/work/T0458-split-the-shr-9-wireframe-geometry-test-so
status: completed
started_at: "2026-12-13T10:51:14Z"
ended_at: "2026-12-13T11:38:14Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 280.5, input: 40, output: 8390, cache_read: 1244877, cache_write: 66219}
  review: {turns: 1, duration_s: 58.6, input: 41849, output: 4603, cache_read: 375984}
work_duration: 2730.9
review_status: approved
review_round: 1
review_requested_at: "2026-12-13T11:37:08Z"
reviewed_by: "@gemini"
review_session: antigravity-20261213-98e1c9
completion-commit: e4938396ab6ce69ed46fa90030b73e5c2adcdb87
---
# T0458: Split the SHR-9 wireframe geometry test so it stops timing out under parallel load

## Goals
The SHR-9 test at `tests/e2e/wireframes.spec.js:1056` takes 26 s alone against a 30 s timeout.
On 2026-12-13 it timed out in a full run at `locator.boundingBox` on the phone preview's `.sharing__people`.
Split it into one test per width, like the comment at line 73 advises, keeping every assertion.
Test-only change: no CHANGELOG entry.
Completion check: `npx playwright test tests/e2e/wireframes.spec.js -g "SHR-9"` passes, each test under 15 s.
Size estimate: 1 files, 60 lines
### Declared Files
- tests/e2e/wireframes.spec.js
### Tests
- Unit: none (test-only change to one e2e spec)
- Integration: the split SHR-9 tests pass at 390 and 1280 px.

## Task Execution Steps
- [x] **[Verify]**    Time the current SHR-9 test alone and record the duration.
- [x] **[Implement]** Split the test into one test per width, keeping every assertion.
- [x] **[Verify]**    Run the split tests and the full wireframes spec; record durations.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-13] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-13] **[Verify]**
  Timed the original SHR-9 test alone at 10.8 s on an idle machine.

- [2026-12-13] **[Implement]**
  Split SHR-9 into phone and desktop tests, keeping every assertion; committed 13e4c10c.

- [2026-12-13] **[Verify]**
  Split tests pass at 8.0 s each alone; full wireframes spec passes 80 of 80; six-worker stress stays under 17.1 s.
  - Proof in validation-proof.md.

- [2026-12-13] **[Verify]**
  Recorded task outcomes.
  - Files touched: 1.
  - Lines touched: 69.
  - Reopenings: 0.

- [2026-12-13] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-13] **[Review]**
  Round 1 approved by @gemini: Approved.
  - Findings: [review-findings-1.md](T0458-split-the-shr-9-wireframe-geometry-test-so/review-findings-1.md).

- [2026-12-13] **[Complete]**
  Task completed successfully.

