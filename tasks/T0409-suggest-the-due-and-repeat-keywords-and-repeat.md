---
id: T0409
owner: "@claude"
needs: []
branch: task/T0409-suggest-the-due-and-repeat-keywords-and-repeat
worktree: .plan/work/T0409-suggest-the-due-and-repeat-keywords-and-repeat
status: active
started_at: "2026-12-08T20:02:05Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0409: Suggest the due and repeat keywords and repeat rules while typing a bracket in the add field

## Goals
Offer the keywords `due:` and `repeat:` and common repeat and due values as suggestions while typing a bracket.
Spec: [technical-spec.md](T0409-suggest-the-due-and-repeat-keywords-and-repeat/technical-spec.md).
Size estimate: 4 files, 250 lines

## Task Execution Steps
- [ ] **[Implement]** Author failing unit and Playwright tests for keyword and value suggestions.
- [ ] **[Verify]**    Run the new tests and confirm they fail.
- [ ] **[Implement]** Add keyword and value suggestions to the add bar option list.
- [ ] **[Verify]**    Run unit tests and the Playwright spec at 390 and 1280 px.
- [ ] **[Doc]**       Update the help docs and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to human.

