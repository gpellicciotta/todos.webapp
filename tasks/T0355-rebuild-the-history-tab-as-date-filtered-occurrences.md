---
id: T0355
owner: ~
needs: ['T0354']
branch: —
worktree: —
status: ready
started_at: —
ended_at: —
review: human
preview: none
protocol: standard
---
# T0355: Rebuild the History tab as date-filtered occurrences with live entries, rule-change markers, and notes, dropping Events

## Goals
Build the History tab as the T0354 wireframe and the History Tab spec describe.
Drop the Events list, its type filter, and its Load more; the Summary counts entries instead of events.
Filter occurrences by a From and To date in the task timezone, defaulting to the last five periods.
Under each occurrence's progress, list its rule-change markers, then its live entries, then its notes.
Undone entries never show; entries come from the server events route while connected, else the local store.
The task-events admin view moves to todos.server T0330.

## Task Execution Steps
- [ ] **[Read]**      Read the chosen T0354 wireframe and the updated History Tab spec.
- [ ] **[Implement]** Author failing unit tests: date filter, live entries, markers, notes, summary, paging.
- [ ] **[Verify]**    Run the new unit tests and confirm they fail.
- [ ] **[Implement]** Author a failing e2e scenario: a kcal task's past day shows entries adding to its total.
- [ ] **[Verify]**    Run the e2e scenario and confirm it fails.
- [ ] **[Implement]** Rebuild task-history.js and adjust views.css and task-editor.js.
- [ ] **[Verify]**    Run the unit and e2e tests, with geometry checks at 390 and 1280 px.
- [ ] **[Visual]**    Save before and after screenshots at 390 and 1280 px in the task folder.
- [ ] **[Doc]**       Update CHANGELOG.md, the getting-started tutorial, and the implementor FAQ when affected.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.
