---
id: T0439
owner: ~
needs: [T0435]
branch: —
worktree: —
status: ready
started_at: —
ended_at: —
review: human
preview: none
protocol: standard
---
# T0439: Add an explicit Create button for new food drafts on the new food route

## Goals
Add an explicit primary `Create` button (and Enter in Name) for new food drafts on `#/foods/new` in `src/js/views/foods.js`, discarding unsaved drafts on close and switching to save-on-change once created, matching `#/lists/new` and the commit rule in `docs/specs/ui-design.md`.

## Task Execution Steps
- [ ] **[Implement]** Add failing unit and e2e tests for explicit Create on `#/foods/new`.
- [ ] **[Verify]**    Run Foods tests and confirm the new tests fail before implementation.
- [ ] **[Implement]** Add draft mode with Create button to `mountFoodEditor` in `src/js/views/foods.js`.
- [ ] **[Verify]**    Run Foods unit and e2e tests at 390 and 1280 px with screenshots.
- [ ] **[Doc]**       Update `docs/specs/ui-design.md` and `CHANGELOG.md`.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

