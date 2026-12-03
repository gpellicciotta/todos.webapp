---
id: T0354
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: active
started_at: "2026-12-03T08:30:15Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0354: Wireframe the reworked History tab: date-filtered occurrences with entries, rule-change markers, and notes, in two alternatives

## Goals
Wireframe the History tab without its Events list, in two alternatives for the user to choose from.
Occurrences filter by a From and To date instead of occurrence numbers.
Each occurrence keeps its number and shows its live entries, its rule-change markers, and its notes as separate lists.
Alternative A shows every occurrence open; alternative B folds each occurrence, the newest open.
After the choice, drop the other alternative and its CSS, and record the decision in ui-design.md.

## Task Execution Steps
- [x] **[Read]**      Read the History wireframe, task-history.js, and the History Tab spec.
- [x] **[Implement]** Add wireframe states for alternatives A and B, with styles in views.css.
- [x] **[Verify]**    Run the wireframe unit and e2e tests for the History screen.
- [x] **[Visual]**    Screenshot both alternatives at 390 and 1280 px into the task folder.
- [ ] **[Review]**    Ask the user to choose an alternative.
- [ ] **[Decided]**   Drop the other alternative and its CSS; update the History Tab spec and TSK-17.
- [ ] **[Verify]**    Rerun the wireframe tests and the Markdown lint.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Decided]**
  User chose separate entry and note lists, rule-change markers, and kept occurrence numbers.

- [2026-12-03] **[Implement]**
  Added History wireframe states for alternative A (all open) and B (folded), with styles in views.css.
  - Screenshots: history-open-*.png, history-folded-*.png, history-folded-long-*.png.

- [2026-12-03] **[Verify]**
  Wireframe unit tests and History wireframe e2e tests passed.
  - vitest wireframes.test.js: 7 passed.
  - playwright wireframes.spec.js history and tabs: 2 passed.

