---
id: T0412
owner: "@claude"
session: claude-20261208-bdb2f6
needs: []
branch: task/T0412-add-multi-select-with-bulk-restore-and-delete
worktree: .plan/work/T0412-add-multi-select-with-bulk-restore-and-delete
status: completed
started_at: "2026-12-08T10:28:09Z"
ended_at: "2026-12-08T19:23:49Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 4, duration_s: 3024.1, input: 390, output: 129515, cache_read: 39029704, cache_write: 677744}
review_status: approved
review_round: 3
review_requested_at: "2026-12-08T17:57:11Z"
work_duration: 26943.8
reviewed_by: "@gpellicciotta"
completion-commit: ec862d3579cad71d05a810cf28350f54eab500fd
---
# T0412: Add multi-select with bulk restore and delete to the recycle bin, and show each task's status and lists

## Goals
Let users multi-select recycle bin entries and restore or permanently delete them in bulk, using the existing bulk store calls.
Show each deleted task's status and the lists it was in, so users can tell entries apart before restoring.
Record the design in ui-design.md, requirements.md, and the Recycle bin wireframes, then build it in recycle-bin.js.
Follow the proposal and open points in technical-spec.md.
Completion check: `npx vitest run tests/unit/recycle-bin.test.js; npx playwright test tests/e2e/bin-selection.spec.js`
Size estimate: 8 files, 380 lines
Size note: the spec, wireframe, and code ship together because the wireframe states drive the e2e geometry checks.

### Screenshots
- Before: [390](T0412-add-multi-select-with-bulk-restore-and-delete/before-bin-390.png).
- After: [390](T0412-add-multi-select-with-bulk-restore-and-delete/after-bin-390.png), [1280](T0412-add-multi-select-with-bulk-restore-and-delete/after-bin-1280.png).

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md, the Recycle Bin section of ui-design.md, recycle-bin.js, bin.js, and the layout rules.
- [x] **[Doc]**       Add requirements BIN-10 and BIN-11, rewrite the Recycle Bin section of ui-design.md, and draw the wireframes.
- [x] **[Implement]** Author failing unit and e2e tests for selection, bulk actions, status, and lists at 390 and 1280 px.
- [x] **[Verify]**    Run the new tests and confirm they fail because selection, status, and lists are missing.
- [x] **[Implement]** Build selection, the bulk bar, and the status and list line in recycle-bin.js with its CSS.
- [x] **[Verify]**    Run the recycle bin unit and e2e tests, the full vitest suite, and eslint; confirm they pass.
- [x] **[Visual]**    Screenshot the bin with and without a selection, light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update the tutorial screenshot if the bin changed, and add a CHANGELOG.md entry.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to human.

- [2026-12-08] **[Implement]**
  Built selection, bulk bar, and details line; listBin now returns task status.
  - bin.js and bin.test.js were undeclared files.
  - capture script height raised to 640.

- [2026-12-08] **[Verify]**
  New tests failed first, then passed; full vitest and eslint pass.
  - query perf test flaky under load, passes alone.
  - e2e run on port 8761; 8754 was busy.

- [2026-12-08] **[Decided]**
  Open points kept at proposal defaults, except lists sort alphabetically and Down focuses the first checkbox.

- [2026-12-08] **[Implement]**
  Size note: crossed the typical line; spec, wireframe, tests, and view ship together so the states drive the geometry checks.
  - Undeclared: bin.js, bin.test.js, welcome.md, capture script.

- [2026-12-08] **[Verify]**
  Recorded task outcomes.
  - Files touched: 11.
  - Lines touched: 608.
  - Reopenings: 0.

- [2026-12-08] **[Read]**
  Read the spec, recycle-bin.js, bin.js, store facade, and vendored selection styles.

- [2026-12-08] **[Doc]**
  Added BIN-10 and BIN-11, rewrote the Recycle Bin section, and drew selection states in the wireframe.

- [2026-12-08] **[Visual]**
  Screenshotted the bin with and without a selection, light and dark, at 390 and 1280 px.
  - All eight light, dark, plain, selected shots are in validation-proof.md.

- [2026-12-08] **[Visual]**
  Linked the before and after screenshots under Screenshots in the Goals.

- [2026-12-08] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-08] **[Review]**
  Round 1 rejected by @gpellicciotta: Review by Claude at the owner's request.
  - Findings: [review-findings-1.md](T0412-add-multi-select-with-bulk-restore-and-delete/review-findings-1.md).

- [2026-12-08] **[Implement]**
  Rework: bumped service worker VERSION, made Shift-click work on the whole target, wrapped details to two lines.
  - Merged main first; check:sw passes.
  - Vitest 2575 and eslint pass.

- [2026-12-08] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-08] **[Review]**
  Round 2 rejected by @gpellicciotta: Review by Claude at the owner's request.
  - Findings: [review-findings-2.md](T0412-add-multi-select-with-bulk-restore-and-delete/review-findings-2.md).

- [2026-12-08] **[Implement]**
  Rework 2: aligned Select all, moved Empty recycle bin into the Recycle bin actions menu, bumped VERSION to .10.
  - Merged main first; check:sw passes.
  - Vitest 2604 and eslint pass.

- [2026-12-08] **[Implement]**
  Size note: now about 14 files and 1000 lines; the menu replaces the toolbar button the same spec, wireframe, and tests cover.

- [2026-12-08] **[Visual]**
  Refreshed the after screenshots for the actions menu and aligned Select all at 390 and 1280 px.

- [2026-12-08] **[Visual]**
  Before: [before](T0412-add-multi-select-with-bulk-restore-and-delete/before-bin-390.png); after: [after](T0412-add-multi-select-with-bulk-restore-and-delete/after-bin-390.png), [1280](T0412-add-multi-select-with-bulk-restore-and-delete/after-bin-1280.png).

- [2026-12-08] **[Verify]**
  plan tasks validate --completion reports one TF017 issue I could not attribute; all linked screenshots exist and plain validate passes.
  - Not caused by mtimes, link text, or log entries.

- [2026-12-08] **[Verify]**
  Completion validation found 1 errors; pending fix turn 1 of 2.
  - TF017.

- [2026-12-08] **[Verify]**
  Fixed TF017: validation-proof.md named a tutorial image file that is not in the companion folder; reworded it.
  - validate --completion now passes.

- [2026-12-08] **[Review]**
  Round 3 requested (mode: human).

- [2026-12-08] **[Review]**
  Round 3 approved by @gpellicciotta: It would still be better to have the 'Restore #' and 'Delete # permanently' buttons shown on the same line as the 'Select all' checkbox, to make the visual connection clearer.

- [2026-12-08] **[Complete]**
  Task completed successfully.

