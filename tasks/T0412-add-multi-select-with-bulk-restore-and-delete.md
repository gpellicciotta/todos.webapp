---
id: T0412
owner: "@claude"
needs: []
branch: task/T0412-add-multi-select-with-bulk-restore-and-delete
worktree: .plan/work/T0412-add-multi-select-with-bulk-restore-and-delete
status: active
started_at: "2026-12-08T10:28:09Z"
ended_at: —
review: human
preview: none
protocol: standard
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

## Task Execution Steps
- [ ] **[Read]**      Read technical-spec.md, the Recycle Bin section of ui-design.md, recycle-bin.js, bin.js, and the layout rules.
- [ ] **[Doc]**       Add requirements BIN-10 and BIN-11, rewrite the Recycle Bin section of ui-design.md, and draw the wireframes.
- [ ] **[Implement]** Author failing unit and e2e tests for selection, bulk actions, status, and lists at 390 and 1280 px.
- [ ] **[Verify]**    Run the new tests and confirm they fail because selection, status, and lists are missing.
- [ ] **[Implement]** Build selection, the bulk bar, and the status and list line in recycle-bin.js with its CSS.
- [ ] **[Verify]**    Run the recycle bin unit and e2e tests, the full vitest suite, and eslint; confirm they pass.
- [ ] **[Visual]**    Screenshot the bin with and without a selection, light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update the tutorial screenshot if the bin changed, and add a CHANGELOG.md entry.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to human.

