---
id: T0407
owner: "@claude"
needs: []
branch: task/T0407-replace-the-bare-date-and-time-words-of
worktree: .plan/work/T0407-replace-the-bare-date-and-time-words-of
status: active
started_at: "2026-12-08T08:22:14Z"
ended_at: —
review: different-agent
preview: none
protocol: standard
---
# T0407: Replace the bare date and time words of quick add with bracket tags for lists, due times, and recurrence

## Goals
Replace the bare date and time words of quick add with explicit bracket tags: `[list]`, `[list: name]`, `[due: when]`, and `[repeat: rule]`.
Words outside brackets stay in the description. Unreadable or conflicting tags stay text and return a warning.
Spec: [technical-spec.md](T0407-replace-the-bare-date-and-time-words-of/technical-spec.md) and the Search and Add design.
Size estimate: 2 files, 350 lines

## Task Execution Steps
- [ ] **[Implement]** Author failing unit tests for tags, bare words, repeat rules, warnings, and escapes.
- [ ] **[Verify]**    Run the quick-add unit tests and confirm the new ones fail.
- [ ] **[Implement]** Rewrite parseQuickAdd with bracket tags, the word table, and tagAt.
- [ ] **[Verify]**    Run the quick-add unit tests and confirm all pass.
- [ ] **[Doc]**       Update the module header and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to different-agent.

