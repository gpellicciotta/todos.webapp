---
id: T0389
owner: "@gemini"
session: antigravity-20261206-7c8e8a
needs: []
branch: task/T0389-render-notes-as-markdown-and-turn-every-link
worktree: .plan/work/T0389-render-notes-as-markdown-and-turn-every-link
status: active
started_at: "2026-12-06T14:44:37Z"
ended_at: —
review: human
preview: none
protocol: standard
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
- [ ] **[Doc]**       Specify the Markdown subset and link rules in requirements.md, ui-design.md, and the Notes wireframe.
- [ ] **[Implement]** Author failing unit tests for the note renderer, links, and unsafe input.
- [ ] **[Implement]** Author a failing e2e test that renders a Markdown note with links at 390 and 1280 px.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Add the note renderer to markdown.js and use it in the Notes tab and History.
- [ ] **[Verify]**    Run the unit suite, the affected e2e specs, lint, and the service-worker check.
- [ ] **[Visual]**    Screenshot a rendered note before and after at 390 and 1280 px in light and dark.
- [ ] **[Doc]**       Update CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Requested by the owner during the entry redesign work loop.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

