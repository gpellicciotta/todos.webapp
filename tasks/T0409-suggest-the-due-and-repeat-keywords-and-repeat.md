---
id: T0409
owner: "@claude"
session: claude-20261208-5fd06a
needs: []
branch: task/T0409-suggest-the-due-and-repeat-keywords-and-repeat
worktree: .plan/work/T0409-suggest-the-due-and-repeat-keywords-and-repeat
status: completed
started_at: "2026-12-08T20:02:05Z"
ended_at: "2026-12-08T20:54:48Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 1304.7, input: 114, output: 42854, cache_read: 6485495, cache_write: 132683}
review_status: approved
review_round: 1
review_requested_at: "2026-12-08T20:24:08Z"
work_duration: 1325.8
reviewed_by: "@gpellicciotta"
completion-commit: 1513ecc251b69c82bc2e8d782b00ea94c3b0612e
---
# T0409: Suggest the due and repeat keywords and repeat rules while typing a bracket in the add field

## Goals
Offer the keywords `due:` and `repeat:` and common repeat and due values as suggestions while typing a bracket.
Spec: [technical-spec.md](T0409-suggest-the-due-and-repeat-keywords-and-repeat/technical-spec.md).
Size estimate: 4 files, 250 lines
Before: [390 px](T0409-suggest-the-due-and-repeat-keywords-and-repeat/before-bracket-390.png), [1280 px](T0409-suggest-the-due-and-repeat-keywords-and-repeat/before-bracket-1280.png).
After: [390 px](T0409-suggest-the-due-and-repeat-keywords-and-repeat/after-keywords-390.png), [1280 px](T0409-suggest-the-due-and-repeat-keywords-and-repeat/after-keywords-1280.png).

## Task Execution Steps
- [x] **[Implement]** Author failing unit and Playwright tests for keyword and value suggestions.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Add keyword and value suggestions to the add bar option list.
- [x] **[Verify]**    Run unit tests and the Playwright spec at 390 and 1280 px.
- [x] **[Doc]**       Update the help docs and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to human.

- [2026-12-08] **[Verify]**
  Unit tests fail before implementation: 10 of 58 add-bar tests fail, suggestTags is missing.

- [2026-12-08] **[Implement]**
  Added suggestTags and add bar suggestions for keywords, due values, and repeat values.
  - Decided: from and until rules stay open for a date.

- [2026-12-08] **[Verify]**
  Fixed two flaky e2e tests found; the active suggestion survives list updates.
  - Vitest 2626 passed; spec 48 of 48 over 8 runs.

- [2026-12-08] **[Doc]**
  Updated tutorial, UI design, and CHANGELOG; bumped service worker VERSION to 2026-12-08.14.

- [2026-12-08] **[Verify]**
  Size note: tests and docs pushed the change past the estimate; one concern, not split.
  - Files touched: 8.
  - Lines touched: 428.
  - Reopenings: 0.

- [2026-12-08] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-08] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-08] **[Complete]**
  Task completed successfully.

