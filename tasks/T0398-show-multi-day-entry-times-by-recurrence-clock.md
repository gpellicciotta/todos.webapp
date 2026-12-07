---
id: T0398
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-07T18:38:44Z"
ended_at: "2026-12-07T18:56:55Z"
review: agent
preview: none
protocol: standard
review_status: approved
review_round: 1
review_requested_at: "2026-12-07T18:54:11Z"
reviewed_by: "@gemini"
review_session: antigravity-20261207-098db0
completion-commit: cc2b5e209600fe84fd3d16199c38249d644b99dd
---
# T0398: Show multi-day entry times by recurrence: clock, weekday, day, or date, with an ISO fallback

## Goals
Show multi-day entry times by the shape of their period, replacing "Sat 21, 12:00".
A weekly period shows the weekday and clock, a monthly one the day, a yearly one the day and month.
Any other multi-day period shows an ISO date and clock; one-day periods keep the clock.
The tooltip keeps the full date.
Completion check: `npx vitest run tests/unit/records.test.js tests/unit/quick-log.test.js`
Size estimate: 15 files, 250 lines
Size note: one concern; call sites, tests, docs, and the time column width only follow the style change.

## Task Execution Steps
- [x] **[Implement]** Add failing unit tests for each period shape and the ISO fallback in records.
- [x] **[Verify]**    Run the new tests and prove they fail before the change.
- [x] **[Implement]** Derive the time style in periodDays and render it in recordTime.
- [x] **[Implement]** Pass the style through task-editor, task-history, task-list, and quick-log.
- [x] **[Verify]**    Run affected unit tests and the sharing and wireframes e2e specs.
- [x] **[Doc]**       Update ui-design.md, the wireframes, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-07] **[Verify]**
  Verified unit, affected e2e, and size-check runs; screenshots at 390 and 1280 px are in the task folder.

- [2026-12-07] **[Decided]**
  Chose the style from period shape, not rules, so older occurrences stay right; widened the time column for ISO dates.

- [2026-12-07] **[Implement]**
  Size note: 15 files and 247 lines, above the typical line; one concern, call sites, docs, and tests follow the style.

- [2026-12-07] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-07] **[Review]**
  Round 1 approved by @gemini: Approved.
  - Findings: [review-findings-1.md](T0398-show-multi-day-entry-times-by-recurrence-clock/review-findings-1.md).

- [2026-12-07] **[Complete]**
  Task completed successfully.

