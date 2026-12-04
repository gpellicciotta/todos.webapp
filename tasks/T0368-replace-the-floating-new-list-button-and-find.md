---
id: T0368
owner: "@claude-code"
session: codex-20261204-fe193e
needs: []
branch: task/T0368-replace-the-floating-new-list-button-and-find
worktree: .plan/work/T0368-replace-the-floating-new-list-button-and-find
status: completed
started_at: "2026-12-04T07:38:14Z"
ended_at: "2026-12-04T08:34:02Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 108.7, input: 75100, output: 3202, cache_read: 903168, cache_write: 0}
work_duration: 119.5
contributors: "@codex"
review_status: approved
review_round: 2
review_requested_at: "2026-12-04T08:29:40Z"
review_session: antigravity-20261204-3cb3b8
reviewed_by: "@gemini"
completion-commit: 00b0293aff8d524a3e6460a1f7def0801809934d
---
# T0368: Replace the floating New list button and find block with a Search or add a list bar

## Goals
Build the Search or add a list bar of the Lists screen as T0367 approved it.
It shows at every list count, filters as the find field does, and its Add creates the list and opens its editor.
Enter follows the Make Enter add preference; Add is disabled while a list of the typed name exists.
The floating New list button, the 12-list threshold, and the Create list button leave the screen.
Completion check: `npx vitest run tests/unit/lists.test.js tests/unit/lists-many-rows.test.js` and `npx playwright test tests/e2e/lists.spec.js tests/e2e/lists-find.spec.js tests/e2e/shell.spec.js` pass.
Size estimate: 9 files, 380 lines

## Task Execution Steps
- [x] **[Read]**      Read the approved T0367 wireframes and rules, lists.js, foods.js, and add-bar.js.
- [x] **[Implement]** Author failing unit tests for Add, the disabled state, and Enter, and e2e scenarios.
- [x] **[Verify]**    Run the tests and confirm they fail for the expected reason.
- [x] **[Implement]** Turn the find block into the Search or add a list bar and remove the floating button.
- [x] **[Verify]**    Run unit and e2e suites, geometry checks at 390 and 1280 px, lint, and the service-worker check.
- [x] **[Doc]**       Update the lists.js header, ui-design.md where T0367 left gaps, and CHANGELOG.md.
- [x] **[Visual]**    Screenshot the Lists screen before and after at 390 and 1280 px, with few and many lists.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-04] **[Review]**
  Review lowered from human to agent by @gpellicciotta: Initial UI review done; technical follow-up review can be done by agent.

- [2026-12-04] **[Verify]**
  Added a failing unit test for the always-visible search and add bar; implementation and remaining verification are unfinished.

- [2026-12-04] **[Read]**
  Took T0368 over from @codex after its turn suspended without a blocker; read the T0367 rules, wireframes, lists.js, foods.js, and add-bar.js.

- [2026-12-04] **[Verify]**
  Unit and e2e tests for the bar, Add, its disabled state, and Enter fail on the missing bar.
  - Unit: 16 of 53 failed.
  - E2E: 10 of 53 failed.

- [2026-12-04] **[Implement]**
  Turned the find block into the Search or add a list bar and removed the floating button, the 12-list threshold, and Create list.
  - Undeclared: src/css/views.css lost the old find-bar and Create list rules.
  - app-chrome.css unchanged: T0367 kept the .fab style.

- [2026-12-04] **[Decide]**
  **[Decided]** The screen folds case, accents, and repeated spaces against own lists before asking the store, which compares names by case only.

- [2026-12-04] **[Verify]**
  Size note: the task measures 9 counted files and 690 lines, above the 400-line typical line; the old controls' tests had to change with them.

- [2026-12-04] **[Verify]**
  Affected unit and e2e suites, geometry at 390 and 1280 px, lint, and the service-worker check pass.
  - Full unit: one failure pre-existing on main, tracked as T0372.
  - Full e2e: settings-sync timed out once, passes alone.

- [2026-12-04] **[Visual]**
  Captured the Lists screen before and after at 390 and 1280 px with 3 and 14 lists; linked in validation-proof.md.

- [2026-12-04] **[Doc]**
  Updated the lists.js header, three stale New list lines in ui-design.md, the technical spec, and CHANGELOG.md.

- [2026-12-04] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-04] **[Review]**
  Round 1 rejected by @gemini: The Search or add a list bar matches the T0367 wireframes, removes the floating New list button, the 12-list threshold,.
  - Findings: [review-findings-1.md](T0368-replace-the-floating-new-list-button-and-find/review-findings-1.md).

- [2026-12-04] **[Implement]**
  Addressed review round 1: the info line returns to its count once a refused name is freed, with a regression test; dropped a stale views.css comment.

- [2026-12-04] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-04] **[Review]**
  Round 2 approved by @gemini: Approved.
  - Findings: [review-findings-2.md](T0368-replace-the-floating-new-list-button-and-find/review-findings-2.md).

- [2026-12-04] **[Verify]**
  Recorded task outcomes.
  - Files touched: 9.
  - Lines touched: 706.
  - Reopenings: 0.

- [2026-12-04] **[Complete]**
  Task completed successfully.

