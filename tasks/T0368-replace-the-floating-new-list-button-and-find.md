---
id: T0368
owner: "@codex"
session: codex-20261204-fe193e
needs: []
branch: task/T0368-replace-the-floating-new-list-button-and-find
worktree: .plan/work/T0368-replace-the-floating-new-list-button-and-find
status: suspended
started_at: "2026-12-04T07:38:14Z"
ended_at: —
review: agent
preview: none
protocol: standard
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
- [ ] **[Read]**      Read the approved T0367 wireframes and rules, lists.js, foods.js, and add-bar.js.
- [ ] **[Implement]** Author failing unit tests for Add, the disabled state, and Enter, and e2e scenarios.
- [ ] **[Verify]**    Run the tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Turn the find block into the Search or add a list bar and remove the floating button.
- [ ] **[Verify]**    Run unit and e2e suites, geometry checks at 390 and 1280 px, lint, and the service-worker check.
- [ ] **[Doc]**       Update the lists.js header, ui-design.md where T0367 left gaps, and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot the Lists screen before and after at 390 and 1280 px, with few and many lists.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-04] **[Review]**
  Review lowered from human to agent by @gpellicciotta: Initial UI review done; technical follow-up review can be done by agent.

- [2026-12-04] **[Verify]**
  Added a failing unit test for the always-visible search and add bar; implementation and remaining verification are unfinished.

