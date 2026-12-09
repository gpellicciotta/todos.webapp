---
id: T0389
owner: "@gemini"
session: antigravity-20261206-7c8e8a
needs: []
branch: task/T0389-render-notes-as-markdown-and-turn-every-link
worktree: .plan/work/T0389-render-notes-as-markdown-and-turn-every-link
status: completed
started_at: "2026-12-06T14:44:37Z"
ended_at: "2026-12-06T15:19:26Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 886.6, input: 419289, output: 57056, cache_read: 13382610}
review_status: approved
review_round: 1
review_requested_at: "2026-12-06T14:59:32Z"
work_duration: 896.4
reviewed_by: "@gpellicciotta"
completion-commit: 1f7fb086b1a051d11952503754b0442d04755618
---
# T0389: Render notes as Markdown and turn every link in a note into a clickable link

## Goals
Let users write notes in Markdown and see them rendered wherever a note is shown, as the owner asked on 2026-12-06.
Users keep typing plain text with Markdown syntax; the stored note stays that text, so sync and the service do not change.
Every link in a note becomes clickable: Markdown links and bare `https://`, `http://`, and `www.` addresses alike.
Reuse the safe DOM renderer of the help docs, `src/js/ui/markdown.js`, which never uses `innerHTML`.
Completion check: `npx vitest run tests/unit/markdown.test.js tests/unit/notes-markdown.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
Size estimate: 9 files, 450 lines

## Task Execution Steps
- [x] **[Read]**      Read markdown.js, the Notes Tab and History sections of ui-design.md, notes.js, and NOT-1.
- [x] **[Doc]**       Specify the Markdown subset and link rules in requirements.md, ui-design.md, and the Notes wireframe.
- [x] **[Implement]** Author failing unit tests for the note renderer, links, and unsafe input.
- [x] **[Implement]** Author a failing e2e test that renders a Markdown note with links at 390 and 1280 px.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Add the note renderer to markdown.js and use it in the Notes tab and History.
- [x] **[Verify]**    Run the unit suite, the affected e2e specs, lint, and the service-worker check.
- [x] **[Visual]**    Screenshot a rendered note before and after at 390 and 1280 px in light and dark.
- [x] **[Doc]**       Update CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Requested by the owner during the entry redesign work loop.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

- [2026-12-06] **[Implement]**
  Added safe DOM renderNote renderer to markdown.js and wired Notes and History views, styles, docs, and SW hashes.

- [2026-12-06] **[Visual]**
  Captured before and after screenshots at 390 and 1280 px in light and dark with zero console or HTTP errors.
  - Before: [before-390-light.png](T0389-render-notes-as-markdown-and-turn-every-link/before-390-light.png), [before-1280-dark.png](T0389-render-notes-as-markdown-and-turn-every-link/before-1280-dark.png).
  - After: [after-390-light.png](T0389-render-notes-as-markdown-and-turn-every-link/after-390-light.png), [after-1280-dark.png](T0389-render-notes-as-markdown-and-turn-every-link/after-1280-dark.png).

- [2026-12-06] **[Verify]**
  Verified unit suite (2454 passed), task-editor and wireframes e2e (71 passed), lint, and SW version check.
  - Files touched: 9.
  - Lines touched: 331.
  - Reopenings: 0.
  - Size note: One feature spanning renderer, views, CSS, docs, tests, and SW bump.

- [2026-12-06] **[Read]**
  Reviewed markdown.js, notes.js, task-history.js, records.js, views.css, NOT-1, ui-design.md, and the Notes wireframe.

- [2026-12-06] **[Doc]**
  Updated NOT-1, added NOT-7, specified note Markdown and link rules in ui-design.md, and updated the Notes wireframe.

- [2026-12-06] **[Verify]**
  Confirmed red-phase failures: 10 new unit tests failed on missing renderNote and 2 new e2e tests failed on plain-text notes.

- [2026-12-06] **[Doc]**
  Added release bullet for Markdown notes and clickable links under v1.2.0-pre in CHANGELOG.md.

- [2026-12-06] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-06] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-06] **[Complete]**
  Task completed successfully.

