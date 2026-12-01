---
id: T0348
owner: "@codex"
needs: []
branch: task/T0348-name-lists-in-the-add-field-with-the
worktree: .plan/work/T0348-name-lists-in-the-add-field-with-the
status: active
started_at: "2026-12-01T23:10:50Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0348: Name lists in the add field with the literal name in square brackets, such as [Dev & AI], instead of #tags

## Goals
Let the add field name a list by its full name in square brackets, such as `Fix bug [Dev & AI]`.
Replace the `#name` tag syntax, so `#` words stay plain description text.
Match the bracketed name ignoring case, accents, and surrounding or repeated spaces, but not punctuation.
Read brackets before dates and times, so `[Today list]` names a list and sets no date.
Update specs, tests, faq.md, and getting-started.md with its add-task screenshot to the new syntax.
List name completion is split out to T0349, which needs this task.
The full rules, examples, and test plan are in [technical-spec.md](T0348-name-lists-in-the-add-field-with-the/technical-spec.md).

## Task Execution Steps
- [ ] **[Read]**      Read the technical spec, quick-add.js, add-bar.js, and the quick add tests.
- [ ] **[Implement]** Rewrite quick-add list tag tests for the bracket syntax and its edge cases in the spec.
- [ ] **[Implement]** Update add-bar, list view, and all-tasks e2e tests from `#home` to `[Home]`.
- [ ] **[Verify]**    Run the changed tests and record their failure output.
- [ ] **[Implement]** Parse bracketed list names in quick-add.js and update add-bar.js comments.
- [ ] **[Verify]**    Run unit, e2e, and lint suites.
- [ ] **[Doc]**       Update ui-design.md, faq.md, getting-started.md, and CHANGELOG.md.
- [ ] **[Doc]**       Switch capture-help-images.mjs to brackets and regenerate the add-task screenshots in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.
