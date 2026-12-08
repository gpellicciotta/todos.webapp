---
id: T0407
owner: "@claude"
session: claude-20261208-880863
needs: []
branch: task/T0407-replace-the-bare-date-and-time-words-of
worktree: .plan/work/T0407-replace-the-bare-date-and-time-words-of
status: completed
started_at: "2026-12-08T08:22:14Z"
ended_at: "2026-12-08T17:12:53Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 414.3, input: 72, output: 36356, cache_read: 2569854, cache_write: 168341}
  review: {turns: 2, duration_s: 152.9, input: 28, output: 6597, cache_read: 515771, cache_write: 59211}
work_duration: 31836.5
review_status: approved
review_round: 2
review_requested_at: "2026-12-08T17:10:23Z"
review_session: claude-20261208-25c824
reviewed_by: "@claude"
completion-commit: 6a054446cf27ea39fee1d4c1dd1ef336518fb456
---
# T0407: Replace the bare date and time words of quick add with bracket tags for lists, due times, and recurrence

## Goals
Replace the bare date and time words of quick add with explicit bracket tags: `[list]`, `[list: name]`, `[due: when]`, and `[repeat: rule]`.
Words outside brackets stay in the description. Unreadable or conflicting tags stay text and return a warning.
Spec: [technical-spec.md](T0407-replace-the-bare-date-and-time-words-of/technical-spec.md) and the Search and Add design.
Size estimate: 2 files, 350 lines

## Task Execution Steps
- [x] **[Implement]** Author failing unit tests for tags, bare words, repeat rules, warnings, and escapes.
- [x] **[Verify]**    Run the quick-add unit tests and confirm the new ones fail.
- [x] **[Implement]** Rewrite parseQuickAdd with bracket tags, the word table, and tagAt.
- [x] **[Verify]**    Run the quick-add unit tests and confirm all pass.
- [x] **[Doc]**       Update the module header and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to different-agent.

- [2026-12-08] **[Verify]**
  npx vitest run tests/unit/quick-add.test.js: 47 failed, 3 passed against the old parser, as expected for the new bracket-tag tests.

- [2026-12-08] **[Implement]**
  Rewrote parseQuickAdd with bracket tags, a word table, recurrence, warnings, and tagAt; decided the first readable due and repeat count, later ones warn as unreadable. Updated add-bar, list, and e2e test inputs to the [due: ...] form.

- [2026-12-08] **[Verify]**
  Quick-add 50/50, full unit suite 2572/2572, eslint clean; proof in validation-proof.md.

- [2026-12-08] **[Review]**
  Review lowered from different-agent to agent by @gpellicciotta: codex and antigravity out of quota until 12-10 and 12-12.

- [2026-12-08] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-08] **[Review]**
  Round 1 rejected by @claude: The rewrite of `parseQuickAdd` meets nearly every goal and spec point.
  - Findings: [review-findings-1.md](T0407-replace-the-bare-date-and-time-words-of/review-findings-1.md).

- [2026-12-08] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-08] **[Implement]**
  Review round 1: guarded the repeat rule and unit lookups with an own-property helper; the new test failed before and passes after. Other table lookups use arrays or isWord and were already safe.

- [2026-12-08] **[Review]**
  Round 2 approved by @claude: The round 1 defect is fixed.
  - Findings: [review-findings-2.md](T0407-replace-the-bare-date-and-time-words-of/review-findings-2.md).

- [2026-12-08] **[Complete]**
  Task completed successfully.

