---
id: T0349
owner: "@codex"
needs: []
branch: task/T0349-offer-list-name-completion-in-the-add-field
worktree: .plan/work/T0349-offer-list-name-completion-in-the-add-field
status: active
started_at: "2026-12-01T23:28:16Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0349: Offer list name completion in the add field after an unescaped [

## Goals
When the caret is inside an unescaped, unclosed `[` in the add field, suggest matching list names.
Typing filters the suggestions, and choosing one completes it to `[Dev & AI] ` with the caret after it.
Support pointer, touch, and keyboard: arrows, Enter or Tab to choose, and Escape to close.
Escape and Enter keep their current add-field meaning whenever the suggestions are closed.
Show it in the spec, wireframe, gallery, and tutorial, and check its geometry at 390 and 1280 px.
The full behavior and test plan are in [technical-spec.md](T0349-offer-list-name-completion-in-the-add-field/technical-spec.md).

## Task Execution Steps
- [ ] **[Read]**      Read the technical spec, add-bar.js, the food picker combobox, and the T0348 parser.
- [ ] **[Visual]**    Capture before screenshots of the add field at 390 and 1280 px, light and dark.
- [ ] **[Implement]** Write unit tests for the bracket query helper and the add-bar suggestion behavior.
- [ ] **[Implement]** Write the e2e scenario with pointer and keyboard choices and geometry checks.
- [ ] **[Verify]**    Run the new tests and record their failure output.
- [ ] **[Implement]** Add the query helper, the suggestion list in add-bar.js, and its styles.
- [ ] **[Doc]**       Update ui-design.md, the wireframe, the gallery, getting-started.md, faq.md, and CHANGELOG.md.
- [ ] **[Verify]**    Run unit, e2e, and lint suites; capture after screenshots at 390 and 1280 px.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-02] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-02] **[Review]**
  Review raised from agent to human.
