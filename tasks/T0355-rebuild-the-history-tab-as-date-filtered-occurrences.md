---
id: T0355
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-03T13:49:27Z"
ended_at: "2026-12-03T22:13:03Z"
review: human
preview: none
protocol: standard
size_status: approved
size_estimate: 9 files, 1211 lines
review_status: approved
review_round: 3
review_requested_at: "2026-12-03T14:13:48Z"
size_approved: 9 files, 1211 lines
size_approved_by: "@giova"
size_approved_at: "2026-12-03T11:24:58Z"
reviewed_by: "@gpellicciotta"
completion-commit: 5aedc0d98ae77a9aa59ef801850db6e4b4be1653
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
- [x] **[Read]**      Read the chosen T0354 wireframe and the updated History Tab spec.
- [x] **[Implement]** Author failing unit tests: date filter, live entries, markers, notes, summary, paging.
- [x] **[Verify]**    Run the new unit tests and confirm they fail.
- [x] **[Implement]** Author a failing e2e scenario: a kcal task's past day shows entries adding to its total.
- [x] **[Verify]**    Run the e2e scenario and confirm it fails.
- [x] **[Implement]** Rebuild task-history.js and adjust views.css and task-editor.js.
- [x] **[Verify]**    Run the unit and e2e tests, with geometry checks at 390 and 1280 px.
- [x] **[Visual]**    Save before and after screenshots at 390 and 1280 px in the task folder.
- [x] **[Doc]**       Update CHANGELOG.md, the getting-started tutorial, and the implementor FAQ when affected.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Screenshots
- Before: [390 px](T0355-rebuild-the-history-tab-as-date-filtered-occurrences/before-history-390.png), [1280 px](T0355-rebuild-the-history-tab-as-date-filtered-occurrences/before-history-1280.png)
- After: [390 px](T0355-rebuild-the-history-tab-as-date-filtered-occurrences/after-history-390.png), [1280 px](T0355-rebuild-the-history-tab-as-date-filtered-occurrences/after-history-1280.png)
- After, day 1 open: [390 px](T0355-rebuild-the-history-tab-as-date-filtered-occurrences/after-history-day-one-390.png), [1280 px](T0355-rebuild-the-history-tab-as-date-filtered-occurrences/after-history-day-one-1280.png)

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Implement]**
  Rebuilt task-history.js as folding, date-filtered occurrences with changes, live entries, and notes; dropped Events.

- [2026-12-03] **[Verify]**
  Unit, e2e with geometry at 390 and 1280 px, lint, and service-worker checks pass; see validation-proof.md.

- [2026-12-03] **[Doc]**
  Size: 9 counted files, about 1,211 changed lines, above the large line; size approval requested.

- [2026-12-03] **[Verify]**
  Recorded task outcomes.
  - Files touched: 9.
  - Lines touched: 1211.
  - Reopenings: 0.

- [2026-12-03] **[Size]**
  Size approval requested for 9 files, 1211 lines.

- [2026-12-03] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-03] **[Size]**
  Size approved by @giova for 9 files, 1211 lines.

- [2026-12-03] **[Review]**
  First review by Claude on the dev server at 390 and 1280 px; fixed the Load more focus, which jumped back to Refresh.

- [2026-12-03] **[Review]**
  Round 1 rejected by @gpellicciotta: The wireframe always shows the author on each time line; the live view shows it only while connected.

- [2026-12-03] **[Implement]**
  Showed the author after the time of every History record, also in local mode, as the owner asked.

- [2026-12-03] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-03] **[Review]**
  Round 2 approved by @giova.

- [2026-12-03] **[Review]**
  Round 3 approved by @gpellicciotta.

- [2026-12-03] **[Review]**
  User approved T0355 round 2 with the retaken screenshots.
  - Reopenings: 1.

- [2026-12-03] **[Complete]**
  Task completed successfully.

