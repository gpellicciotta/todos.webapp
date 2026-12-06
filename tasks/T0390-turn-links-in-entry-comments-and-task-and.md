---
id: T0390
owner: "@gemini"
needs: []
branch: task/T0390-turn-links-in-entry-comments-and-task-and
worktree: .plan/work/T0390-turn-links-in-entry-comments-and-task-and
status: active
started_at: "2026-12-06T15:19:30Z"
ended_at: —
review: human
preview: none
protocol: standard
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
- [ ] **[Read]**      Read T0389's link rules and code, records.js, the task and list rows, and the editor header.
- [ ] **[Doc]**       Specify clickable links per surface in requirements.md and ui-design.md, and the wireframes.
- [ ] **[Implement]** Author failing unit tests for plain text with links and for unsafe input.
- [ ] **[Implement]** Author failing e2e tests: a link in a row, a comment, and the editor header at 390 and 1280 px.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Render links on each surface, restructuring rows so no link nests inside another.
- [ ] **[Verify]**    Run the unit suite, the affected e2e specs, lint, and the service-worker check.
- [ ] **[Visual]**    Screenshot each surface before and after at 390 and 1280 px in light and dark.
- [ ] **[Doc]**       Update CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Requested by the owner as the follow-up of T0389.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

