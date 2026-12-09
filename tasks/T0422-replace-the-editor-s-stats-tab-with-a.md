---
id: T0422
owner: ~
needs: ['T0421']
branch: —
worktree: —
status: ready
started_at: —
ended_at: —
review: human
preview: none
protocol: standard
---
# T0422: Replace the editor's Stats tab with a Stats link in History, restoring the tab font

## Goals
Remove the Stats tab from the task editor, because five tabs scroll on a phone.
Restore the previous font size of the four remaining tabs.
On recurring tasks, the History tab gets a Stats tab that opens the task in the Stats view.

## Task Execution Steps
- [ ] **[Read]**      Read the Task Editor sections of ui-design.md and commit b9a271f0.
- [ ] **[Implement]** Write failing unit and Playwright tests from the technical spec.
- [ ] **[Verify]**    Run the new tests and confirm they fail.
- [ ] **[Implement]** Remove the editor's Stats tab and the small tab font.
- [ ] **[Implement]** Add the History and Stats strip to the History tab.
- [ ] **[Verify]**    Run unit tests, Playwright tests, lint, and the service worker check.
- [ ] **[Visual]**    Screenshot the tab strip and History before and after at 390 and 1280 px.
- [ ] **[Doc]**       Update ui-design.md, requirements.md, the wireframes, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-09] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-09] **[Review]**
  Review raised from agent to human.

