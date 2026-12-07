---
id: T0397
owner: "@gemini"
session: antigravity-20261207-9c9f66
needs: []
branch: task/T0397-rename-the-checks-measure-to-check-count-and
worktree: .plan/work/T0397-rename-the-checks-measure-to-check-count-and
status: completed
started_at: "2026-12-07T09:57:53Z"
ended_at: "2026-12-07T10:18:18Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 971.5, input: 322907, output: 51296, cache_read: 11983479}
  review: {turns: 1, duration_s: 237.6, input: 132066, output: 8201, cache_read: 1847455}
review_status: approved
review_round: 1
review_requested_at: "2026-12-07T10:14:14Z"
reviewed_by: "@gemini"
review_session: antigravity-20261207-2b3986
work_duration: 1225.0
completion-commit: 691ddae6014332230a114f5d07fceed3d9336257
---
# T0397: Rename the Checks measure to Check count and Reading to Latest value in the app and its docs

## Goals
Rename two goal measures in every user-facing text: Checks becomes Check count, and Reading becomes Latest value.
The owner decided this on 2026-12-07, after "Reading" was mistaken for reading books.
Stored data, backups, and the REST API keep `goal-measure` values `checks` and `reading` unchanged.
Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
Size estimate: 10 files, 150 lines

## Rules
- Rules editor measure choices read: Check count, Time spent, Amount (sum), and Latest value.
- The entry field for a Latest value task is labeled Value, followed by the unit as Amount does today.
- Progress and verdict texts say "value" for that measure.
  - "No reading yet." becomes "No value yet."
  - "Failed: no reading logged." becomes "Failed: no value logged."
  - "79.8 kg (carried)" keeps its form.
- Prose that names a task kind by measure uses the new names.
  - "Times tasks" becomes "Check count tasks"; "Reading tasks" becomes "Latest value tasks".
  - Plain English like "a reading of 79.8 kg" may stay where no label is meant.
- Update docs/requirements.md, docs/specs/ui-design.md, docs/design/ui-wireframes.html, and the visual style gallery.
- Update the Help tutorial and FAQ texts in the app if they name either measure.
- In docs/implementor-faq.md, delete the line "Until the rename ships, the Rules editor labels Check count as Checks...".
- Rename only labels and prose; never rename code identifiers, CSS classes, or stored values.
- Search src, docs, and tests for "Checks", "Reading", "Times task", and "reading" and fix each user-facing hit.
- Follow the Layout and Alignment Rules; assert the Rules editor and Status at 390 and 1280 px with tests/e2e/geometry.js.

## Task Execution Steps
- [x] **[Read]**      Read the Rules editor, entry form, and progress strings, and list every user-facing hit.
- [x] **[Implement]** Change unit and e2e expectations to the new labels and confirm they fail.
- [x] **[Implement]** Rename the labels and texts in src.
- [x] **[Verify]**    Run unit and affected e2e suites, geometry checks at 390 and 1280 px, lint, and the SW check.
- [x] **[Doc]**       Update requirements.md, ui-design.md, the wireframes, the gallery, the FAQ, and CHANGELOG.md.
- [x] **[Visual]**    Screenshot the Rules editor and a Latest value task's Status before and after at 390 and 1280 px.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-07] **[Read]**
  Audited src, docs, and tests for Checks, Reading, and Times task user-facing strings.
  - 4 view files in src need label updates.
  - Visual style gallery only uses Reading as a book list name.

- [2026-12-07] **[Implement]**
  Updated unit and e2e expectations, confirmed red-phase failures, then renamed measure labels in src views.
  - task-editor, entry-form, quick-log, task-list, and SW updated.
  - Size note: 18 files form one atomic user-facing rename across UI, tests, and docs.

- [2026-12-07] **[Doc]**
  Updated requirements, ui-design, visual-style-guide, ui-wireframes, implementor-faq, Help tutorial/FAQ, and CHANGELOG.

- [2026-12-07] **[Visual]**
  Captured before and after screenshots of Rules editor and Latest value Status at 390 and 1280 px.
  - [Rules before 390](T0397-rename-the-checks-measure-to-check-count-and/rules-editor-before-390.png) and [after](T0397-rename-the-checks-measure-to-check-count-and/rules-editor-after-390.png).
  - [Rules before 1280](T0397-rename-the-checks-measure-to-check-count-and/rules-editor-before-1280.png) and [after](T0397-rename-the-checks-measure-to-check-count-and/rules-editor-after-1280.png).
  - [Status before 390](T0397-rename-the-checks-measure-to-check-count-and/status-latest-value-before-390.png) and [after](T0397-rename-the-checks-measure-to-check-count-and/status-latest-value-after-390.png).
  - [Status before 1280](T0397-rename-the-checks-measure-to-check-count-and/status-latest-value-before-1280.png) and [after](T0397-rename-the-checks-measure-to-check-count-and/status-latest-value-after-1280.png).

- [2026-12-07] **[Verify]**
  Passed full unit suite (2495), task-editor e2e (53), quick-log/wireframes e2e, lint, and SW check.
  - Geometry checks passed at 390 and 1280 px.
  - Recorded verbatim outputs in validation-proof.md.

- [2026-12-07] **[Verify]**
  Recorded task outcomes.
  - Files touched: 18.
  - Lines touched: 273.
  - Reopenings: 0.

- [2026-12-07] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-07] **[Review]**
  Round 1 approved by @gemini: Approved.
  - Findings: [review-findings-1.md](T0397-rename-the-checks-measure-to-check-count-and/review-findings-1.md).

- [2026-12-07] **[Complete]**
  Task completed successfully.

