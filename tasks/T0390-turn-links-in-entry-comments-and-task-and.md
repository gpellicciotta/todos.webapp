---
id: T0390
owner: "@gemini"
session: antigravity-20261206-ed217d
needs: []
branch: task/T0390-turn-links-in-entry-comments-and-task-and
worktree: .plan/work/T0390-turn-links-in-entry-comments-and-task-and
status: completed
started_at: "2026-12-06T15:19:30Z"
ended_at: "2026-12-06T19:08:59Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 2787.0, input: 1242572, output: 142571, cache_read: 42848705}
  review: {turns: 1, duration_s: 143.5, input: 16, output: 2418, cache_read: 393371, cache_write: 30903}
review_status: approved
review_round: 2
review_requested_at: "2026-12-06T19:02:39Z"
work_duration: 13768.9
reviewed_by: "@claude"
review_session: claude-20261206-daa61a
completion-commit: d6cd1d26c3e6beabae53c5d0a13ac60d2daa845c
---
# T0390: Turn links in entry comments and task and list descriptions into clickable links

## Goals
Make every link in entry comments, task descriptions, and list descriptions clickable, as the owner asked on 2026-12-06.
These texts stay plain text: only links render, with no other Markdown.
Reuse the link detection and link rules that T0389 adds to `src/js/ui/markdown.js` for notes.
Task rows and list rows open on a click, so a link inside them must open the link without opening the row.
Completion check: `npx vitest run tests/unit/notes-markdown.test.js` and `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/all-tasks.spec.js tests/e2e/lists.spec.js` pass.
Size estimate: 9 files, 400 lines

## Task Execution Steps
- [x] **[Read]**      Read T0389's link rules and code, records.js, the task and list rows, and the editor header.
- [x] **[Doc]**       Specify clickable links per surface in requirements.md and ui-design.md, and the wireframes.
- [x] **[Implement]** Author failing unit tests for plain text with links and for unsafe input.
- [x] **[Implement]** Author failing e2e tests: a link in a row, a comment, and the editor header at 390 and 1280 px.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Render links on each surface, restructuring rows so no link nests inside another.
- [x] **[Verify]**    Run the unit suite, the affected e2e specs, lint, and the service-worker check.
- [x] **[Visual]**    Screenshot each surface before and after at 390 and 1280 px in light and dark.
- [x] **[Doc]**       Update CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Requested by the owner as the follow-up of T0389.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

- [2026-12-06] **[Read]**
  Read T0389 link rules, records, task and list rows, list view, editor header, and test suites.

- [2026-12-06] **[Doc]**
  Specified clickable plain-text links in requirements, UI design, and wireframes for rows, comments, headers, and list descriptions.

- [2026-12-06] **[Implement]**
  Authored failing unit tests for renderLinks and failing Playwright tests for rows, comments, editor headers, and lists.

- [2026-12-06] **[Verify]**
  Confirmed red-phase failures: 5 new unit tests failed with missing renderLinks and 6 new e2e tests found 0 links.

- [2026-12-06] **[Implement]**
  Implemented renderLinks and stretched row links with aria-labelledby across comments, descriptions, and editor header. Size note: touches 18 files and 590 lines because all surfaces and row-DOM tests update together.
  - Undeclared test updates: task-list.test.js, list.spec.js, editor-spacing.spec.js.

- [2026-12-06] **[Visual]**
  Captured before and after screenshots at 390 and 1280 px in light and dark themes with zero console or network errors.
  - Editor/rows: [before](T0390-turn-links-in-entry-comments-and-task-and/before-editor-1280-light.png), [after](T0390-turn-links-in-entry-comments-and-task-and/after-editor-1280-light.png).
  - Mobile dark: [before](T0390-turn-links-in-entry-comments-and-task-and/before-editor-390-dark.png), [after](T0390-turn-links-in-entry-comments-and-task-and/after-editor-390-dark.png).
  - List/Lists: [before](T0390-turn-links-in-entry-comments-and-task-and/before-lists-1280-dark.png), [after](T0390-turn-links-in-entry-comments-and-task-and/after-lists-1280-dark.png).

- [2026-12-06] **[Doc]**
  Updated CHANGELOG.md under v1.2.0-pre and bumped service worker VERSION to 2026-12-06.4 with refreshed precache hashes.

- [2026-12-06] **[Verify]**
  All checks green: 88 unit files (2461 tests), 130 affected e2e tests, wireframes, ESLint, and SW version check.
  - Files touched: 18.
  - Lines touched: 590.
  - Reopenings: 0.

- [2026-12-06] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-06] **[Review]**
  Review lowered from human to agent by @gpellicciotta: Owner trusts agent review for clickable links.

- [2026-12-06] **[Review]**
  Round 1 rejected by @giova: Links hidden by truncation take focus and leave the clipped text scrolled.
  - Findings: [review-findings-1.md](T0390-turn-links-in-entry-comments-and-task-and/review-findings-1.md).

- [2026-12-06] **[Implement]**
  Fixed Round 1 truncation focus defect using overflow: clip and :has(:focus-visible) expansion. Added four-link Tab tests at 390 and 1280 px.
  - Surfaces: task rows, editor headers, and Lists overview descriptions.
  - Service worker bumped to 2026-12-06.6 with refreshed precache hashes.
  - Size note: 841 lines after adding three four-link keyboard e2e tests.

- [2026-12-06] **[Verify]**
  Round 1 rework verified green: 2467 unit tests, 158 affected e2e tests, 17 spacing/wireframe tests, lint, and SW check.
  - Files touched: 18.
  - Lines touched: 841.
  - Reopenings: 0.

- [2026-12-06] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-06] **[Review]**
  Round 2 approved by @claude: The Round 1 blocking defect is fixed.
  - Findings: [review-findings-2.md](T0390-turn-links-in-entry-comments-and-task-and/review-findings-2.md).

- [2026-12-06] **[Complete]**
  Task completed successfully.

