---
id: T0339
owner: "@codex"
session: codex-20261201-b39446
needs: []
branch: task/T0339-rebuild-the-food-editor-to-save-on-change
worktree: .plan/work/T0339-rebuild-the-food-editor-to-save-on-change
status: completed
started_at: "2026-12-01T12:30:21Z"
ended_at: "2026-12-01T14:48:15Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 4, duration_s: 1425.3, input: 251705, output: 38336, cache_read: 22096128, cache_write: 0}
work_duration: 1425.2
review_status: approved
review_round: 3
review_requested_at: "2026-12-01T14:42:55Z"
reviewed_by: "@giova"
completion-commit: 3afbc72962ac863d05bb50b3dd5422cec0463375
---
# T0339: Rebuild the food editor to save on change, with compact units, and move list editor fields into the label column

## Goals
Rebuild the food editor like the task and list editors: every valid change saves, with no Save or Cancel.
Name and Info link sit in a shared label column; the list editor's Name and Description move into it too.
Units get their own section with + Add unit at the right of its heading, and one compact row per unit.
Removing a unit has a tooltip and an Undo toast; Delete food moves into a Danger zone with its note.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the proposal screens it names.
- [x] **[Implement]** Author failing unit and browser tests for the behavior in technical-spec.md.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [x] **[Implement]** Build the change and move its proposal styles into src/css.
- [x] **[Verify]**    Run the affected unit tests and browser specs, and wireframes.spec.js, until they pass.
- [x] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update the specs, the wireframe page, and CHANGELOG.md, as technical-spec.md lists.
- [x] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Review]**
  Review raised from agent to human.

- [2026-12-01] **[Verify]**
  Recorded failing unit and browser regressions; implementation and remaining acceptance checks are incomplete.

- [2026-12-01] **[Blocked]**
  Resumed: unfinished work is not a blocker. Continue from where the last turn stopped; suspend only for a real external blocker.

- [2026-12-01] **[Implement]**
  Size note: the shared label column and food editor must ship together. Added task-editor.js and the style gallery beyond declared files.

- [2026-12-01] **[Visual]**
  Captured food editor before and after at 390 and 1280 pixels in light and dark; inspected captures and checked browser errors.
  - [Before 390 light](T0339-rebuild-the-food-editor-to-save-on-change/before-390-light.png) · [After 390 light](T0339-rebuild-the-food-editor-to-save-on-change/after-390-light.png).
  - [Before 390 dark](T0339-rebuild-the-food-editor-to-save-on-change/before-390-dark.png) · [After 390 dark](T0339-rebuild-the-food-editor-to-save-on-change/after-390-dark.png).
  - [Before 1280 light](T0339-rebuild-the-food-editor-to-save-on-change/before-1280-light.png) · [After 1280 light](T0339-rebuild-the-food-editor-to-save-on-change/after-1280-light.png).
  - [Before 1280 dark](T0339-rebuild-the-food-editor-to-save-on-change/before-1280-dark.png) · [After 1280 dark](T0339-rebuild-the-food-editor-to-save-on-change/after-1280-dark.png).

- [2026-12-01] **[Verify]**
  Recorded verification and visual evidence; the isolated browser suite passed after an artifact collision in concurrent runs.
  - Files touched: 13.
  - Lines touched: 448.
  - Reopenings: 0.

- [2026-12-01] **[Doc]**
  Updated the wireframes, design specifications, gallery, and changelog for the editor changes.

- [2026-12-01] **[Verify]**
  Updated service worker precache hashes and confirmed the version check passed.

- [2026-12-01] **[Verify]**
  Rechecked food tests and service worker hashes after reporting the unit-limit error.

- [2026-12-01] **[Visual]**
  Captured the style gallery in both themes at phone and desktop widths; browser checks found no failed requests or errors.
  - [Gallery before](T0339-rebuild-the-food-editor-to-save-on-change/gallery-before-390-dark.png) · [Gallery after](T0339-rebuild-the-food-editor-to-save-on-change/gallery-after-390-dark.png).

- [2026-12-01] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-01] **[Review]**
  Round 1 rejected by @giova: Add unit draws its plus as typed text instead of the plus icon that the proposal and the add bar use.
  - Review by Claude at the owner's request.
  - Findings: [review-findings-1.md](T0339-rebuild-the-food-editor-to-save-on-change/review-findings-1.md).

- [2026-12-01] **[Implement]**
  Replaced the typed plus with the shared sprite in the food editor and wireframe; added a regression test.

- [2026-12-01] **[Visual]**
  Recaptured the editor after review at both widths and themes; checked layout and browser errors.
  - [390 light](T0339-rebuild-the-food-editor-to-save-on-change/review-1-after-390-light.png) · [390 dark](T0339-rebuild-the-food-editor-to-save-on-change/review-1-after-390-dark.png).
  - [1280 light](T0339-rebuild-the-food-editor-to-save-on-change/review-1-after-1280-light.png) · [1280 dark](T0339-rebuild-the-food-editor-to-save-on-change/review-1-after-1280-dark.png).

- [2026-12-01] **[Verify]**
  The affected unit and browser tests, lint, and service worker check passed; red-phase evidence is recorded.

- [2026-12-01] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-01] **[Review]**
  Round 2 rejected by @giova: Owner: add new units at the top and focus their Unit name field; record the Add-focus rule.
  - Findings: [review-findings-2.md](T0339-rebuild-the-food-editor-to-save-on-change/review-findings-2.md).

- [2026-12-01] **[Implement]**
  Inserted new units first, focused their name field, and recorded the owner's general Add-focus rule.

- [2026-12-01] **[Visual]**
  Captured the new focused row at both widths and themes; checked geometry and browser errors.
  - [390 light](T0339-rebuild-the-food-editor-to-save-on-change/review-2-after-390-light.png) · [390 dark](T0339-rebuild-the-food-editor-to-save-on-change/review-2-after-390-dark.png).
  - [1280 light](T0339-rebuild-the-food-editor-to-save-on-change/review-2-after-1280-light.png) · [1280 dark](T0339-rebuild-the-food-editor-to-save-on-change/review-2-after-1280-dark.png).

- [2026-12-01] **[Verify]**
  Recorded failing-first and passing unit and browser tests, plus lint and service worker verification.

- [2026-12-01] **[Review]**
  Round 3 requested (mode: human).

- [2026-12-01] **[Review]**
  Round 3 approved by @giova.

- [2026-12-01] **[Complete]**
  Task completed successfully.

