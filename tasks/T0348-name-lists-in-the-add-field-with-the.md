---
id: T0348
owner: "@codex"
session: codex-20261202-12bd98
needs: []
branch: task/T0348-name-lists-in-the-add-field-with-the
worktree: .plan/work/T0348-name-lists-in-the-add-field-with-the
status: active
started_at: "2026-12-01T23:10:50Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 597.7, input: 70121, output: 12652, cache_read: 5515520, cache_write: 0}
  review: {turns: 1, duration_s: 273.4, input: 119701, output: 16323, cache_read: 1146039}
review_status: pending
review_round: 2
review_requested_at: "2026-12-01T23:26:10Z"
review_session: antigravity-20261202-5542b8
work_duration: 780.9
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
- [x] **[Read]**      Read the technical spec, quick-add.js, add-bar.js, and the quick add tests.
- [x] **[Implement]** Rewrite quick-add list tag tests for the bracket syntax and its edge cases in the spec.
- [x] **[Implement]** Update add-bar, list view, and all-tasks e2e tests from `#home` to `[Home]`.
- [x] **[Verify]**    Run the changed tests and record their failure output.
- [x] **[Implement]** Parse bracketed list names in quick-add.js and update add-bar.js comments.
- [x] **[Verify]**    Run unit, e2e, and lint suites.
- [x] **[Doc]**       Update ui-design.md, faq.md, getting-started.md, and CHANGELOG.md.
- [x] **[Doc]**       Switch capture-help-images.mjs to brackets and regenerate the add-task screenshots in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-02] **[Verify]**
  Unit and browser suites passed sequentially; ESLint passed. Concurrent runs timed out under load. Markdown lint reported existing issues.

- [2026-12-02] **[Doc]**
  Updated syntax guidance and inspected regenerated light and dark add-field screenshots.
  - Size note: tutorial images and integration coverage require 13 files.

- [2026-12-02] **[Verify]**
  Recorded task outcomes.
  - Files touched: 13.
  - Lines touched: 151.
  - Reopenings: 0.

- [2026-12-02] **[Implement]**
  Replaced list tags with bracketed names and covered parsing, permissions, preview, and task creation.

- [2026-12-02] **[Read]**
  Reviewed the task specification, parser, add bar, and existing tests.

- [2026-12-02] **[Verify]**
  Confirmed failing tests before implementation and passing focused tests afterward.

- [2026-12-02] **[Implement]**
  Updated list-view and all-tasks scenarios to use bracketed names.

- [2026-12-02] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-02] **[Review]**
  Round 1 rejected by @gemini: The bracketed quick-add parser in `src/js/core/quick-add.js`, updated docs, e2e coverage, and regenerated light/dark tutorial screenshots meet the syntax and behavior.
  - Findings: [review-findings-1.md](T0348-name-lists-in-the-add-field-with-the/review-findings-1.md).

- [2026-12-02] **[Implement]**
  Addressed review findings: refreshed offline cache and strengthened literal-name regression tests.

- [2026-12-02] **[Verify]**
  Unit suite, ESLint, and service worker check passed after review fixes.

- [2026-12-02] **[Review]**
  Round 2 requested (mode: agent).

