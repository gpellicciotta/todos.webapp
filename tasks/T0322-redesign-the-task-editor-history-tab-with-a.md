---
id: T0322
owner: "@codex"
session: codex-20261201-e880a3
needs: []
branch: task/T0322-redesign-the-task-editor-history-tab-with-a
worktree: .plan/work/T0322-redesign-the-task-editor-history-tab-with-a
status: active
started_at: "2026-12-01T01:33:38Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0322: Redesign the task editor History tab with a summary table, filters, and two-line occurrences and events

## Goals
Replace Details and History with a Summary table: Created, Last updated, Occurrences with completed and failed shares, Events with the log count, then Refresh.
List occurrences under a From # / to # filter, by default the current number minus 4 to the current one.
Show each occurrence as "#number, outcome, date", then its progress.
List events under a type and date-range filter, by default Log events from 3 days ago until today.
Show each event as "type, who, date", then its details, possibly over several lines.
Show 20 matches per list, with Load more for the rest; Summary counts come from the local stores.
The design is in T0320's proposal page; see technical-spec.md.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md, the proposal page's History screen, and task-history.js.
- [ ] **[Implement]** Author failing unit and browser tests for the summary, both filters, the item layout, and paging.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Build the Summary table, filters, two-line items, and local counts in task-history.js.
- [ ] **[Verify]**    Run the affected unit tests, task-editor.spec.js, and wireframes.spec.js until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update ui-design.md, the wireframe page, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Read]**
  Inspected the specification, proposed History screen, existing renderer, and editor integration. A summary regression test currently fails.

