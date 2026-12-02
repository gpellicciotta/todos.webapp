---
id: T0349
owner: "@codex"
session: codex-20261202-450195
needs: []
branch: task/T0349-offer-list-name-completion-in-the-add-field
worktree: .plan/work/T0349-offer-list-name-completion-in-the-add-field
status: completed
started_at: "2026-12-01T23:28:16Z"
ended_at: "2026-12-02T07:33:56Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 1229.2, input: 207583, output: 28400, cache_read: 13940352, cache_write: 0}
work_duration: 1229.1
review_status: approved
review_round: 2
review_requested_at: "2026-12-02T07:10:12Z"
reviewed_by: "@gpellicciotta"
completion-commit: fa36873973d9c9e60d8db13b0ea833aa5a9357bc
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
- [x] **[Read]**      Read the technical spec, add-bar.js, the food picker combobox, and the T0348 parser.
- [x] **[Visual]**    Capture before screenshots of the add field at 390 and 1280 px, light and dark.
- [x] **[Implement]** Write unit tests for the bracket query helper and the add-bar suggestion behavior.
- [x] **[Implement]** Write the e2e scenario with pointer and keyboard choices and geometry checks.
- [x] **[Verify]**    Run the new tests and record their failure output.
- [x] **[Implement]** Add the query helper, the suggestion list in add-bar.js, and its styles.
- [x] **[Doc]**       Update ui-design.md, the wireframe, the gallery, getting-started.md, faq.md, and CHANGELOG.md.
- [x] **[Verify]**    Run unit, e2e, and lint suites; capture after screenshots at 390 and 1280 px.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-02] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-02] **[Review]**
  Review raised from agent to human.

- [2026-12-02] **[Verify]**
  Baseline and completion screenshots show the add bar at the viewport bottom. Suggestions below it are clipped at 390 and 1280 pixels.

- [2026-12-02] **[Blocked]**
  The required below-field placement conflicts with visible suggestions. Decide whether to open above the field or reposition the add bar.

- [2026-12-02] **[Verify]**
  Targeted unit tests passed 62 cases; the browser scenario passed twice but scrolled clipped options into view. Screenshots and output are in validation-proof.md.

- [2026-12-02] **[Verify]**
  Completion validation reported eight issues because execution steps remain unfinished. The partial implementation is committed as 16e3eb0.

- [2026-12-02] **[Decided]**
  Open the suggestions above the input, since the add bar sits at the viewport bottom; the spec now says so.

- [2026-12-02] **[Verify]**
  Unit suite passed 2,316 tests; browser suite passed 39 tests; lint passed. Screenshots and focused membership checks are recorded in validation-proof.md.

- [2026-12-02] **[Verify]**
  Recorded outcomes and existing Markdown lint findings.
  - Files touched: 13.
  - Lines touched: 283.
  - Reopenings: 1.

- [2026-12-02] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-02] **[Review]**
  Round 1 rejected by @gpellicciotta: Review by Claude at your request: npm cache committed, completion inside a name leaves debris, stale screenshots.
  - Findings: [review-findings-1.md](T0349-offer-list-name-completion-in-the-add-field/review-findings-1.md).

- [2026-12-02] **[Verify]**
  Addressed all three review findings: removed the tracked cache, fixed completion within names, and recaptured four screenshots. Regression, unit, browser, and lint evidence is recorded.

- [2026-12-02] **[Verify]**
  Confirmed no cache files remain tracked and the branch diff contains 14 project files. Completion validation passed.
  - Files touched: 14.
  - Lines touched: 329.
  - Reopenings: 1.

- [2026-12-02] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-02] **[Review]**
  Round 2 approved by @gpellicciotta.

- [2026-12-02] **[Complete]**
  Task completed successfully.

