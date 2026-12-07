---
id: T0397
owner: "@gemini"
needs: []
branch: task/T0397-rename-the-checks-measure-to-check-count-and
worktree: .plan/work/T0397-rename-the-checks-measure-to-check-count-and
status: active
started_at: "2026-12-07T09:57:53Z"
ended_at: —
review: agent
preview: none
protocol: standard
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
- [ ] **[Read]**      Read the Rules editor, entry form, and progress strings, and list every user-facing hit.
- [ ] **[Implement]** Change unit and e2e expectations to the new labels and confirm they fail.
- [ ] **[Implement]** Rename the labels and texts in src.
- [ ] **[Verify]**    Run unit and affected e2e suites, geometry checks at 390 and 1280 px, lint, and the SW check.
- [ ] **[Doc]**       Update requirements.md, ui-design.md, the wireframes, the gallery, the FAQ, and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot the Rules editor and a Latest value task's Status before and after at 390 and 1280 px.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.
