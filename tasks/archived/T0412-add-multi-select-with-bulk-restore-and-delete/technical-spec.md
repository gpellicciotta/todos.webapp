## Technical Specifications

### Declared Files
- src/js/views/recycle-bin.js
- src/css/views.css
- docs/design/ui-wireframes.html
- docs/specs/ui-design.md
- docs/requirements.md
- tests/unit/recycle-bin.test.js
- tests/e2e/bin-selection.spec.js
- tests/unit/wireframes.test.js

### Why
Today the bin offers Restore and Delete permanently per row, and bulk actions only for the whole bin or the filter result (`BIN-7`, `BIN-9`).
Users cannot pick a few entries.
A row also shows only the name and the deletion time, so two tasks with similar names are hard to tell apart.

### Proposed Design
Written as a proposal for the reviewer; every item can be changed in review.

- Selection: each row starts with a checkbox, with the accessible name "Select {{name}}". A header row holds "Select all" for the rows the filter shows, in the tri-state of a native checkbox.
  Shift-click selects a range; Space toggles the focused row's checkbox.
- Bulk bar: while at least one row is selected, "Restore {{n}}" and "Delete {{n}} permanently" apply to the selection and replace the filter-based buttons and Empty recycle bin. With no selection, the existing buttons stay as they are (`BIN-7`, `BIN-9`).
- Restore acts at once and toasts the counts, as the filter's Restore does, including "could no longer be restored" for expired entries.
- Delete permanently asks in place first: "Permanently delete 1 list and 2 tasks? This cannot be undone." with Keep and Delete all, as the filter's Delete does. Escape or Keep closes the question; focus returns to the bulk bar.
- After either action, the acted rows leave the selection; the filter stays and focus moves to the find field, as in `BIN-9`.
- The info line adds "3 selected" while a selection exists, politely announced.
- Row buttons stay for single entries; selecting a row hides its own Restore and Delete permanently so they cannot differ from the bulk bar.
- Task rows get a second line: status text from `STATUS_LABELS` of the task's current occurrence, then "In: {{list}}, {{list}}", or "In no list". Lists use `listMemberships` of the deleted task, which stay stored (`BIN-3`).
  Long list names truncate with an ellipsis and a tooltip that never breaks inside a word; up to 3 names show, then "+{{n}} more".
- Lists in the bin that held the task show with a small bin glyph and the tooltip "In the recycle bin"; restoring the task does not restore them.
- Deleted list rows keep their current line; the status line is for tasks only.
- Compact rows keep the days left and icon-only actions; the checkbox and the status line fit at 390 px without wrapping the actions.
- Selection lasts for the session, like the filter, and drops entries that leave the bin (purged, restored on another device, or expired).

### Open Points for the Reviewer
Defaults below are used unless the review changes them.
- A filter change keeps the selection (default no: the selection is limited to the visible rows).
- Show the status as plain text (default) or as the same chip the task list uses.
- Show lists that are themselves in the bin with a glyph (default) or leave them out.
- Row checkboxes always visible (default) or only after a long press or a Select button.

### Tests
- Unit: selection state, range select, select all with a filter, bulk restore and purge calls with counts, expired skip, and the status and list line, including no list, deleted lists, and more than 3 lists.
- Integration: a Playwright spec at 390 and 1280 px selects rows, restores some, deletes some after the question, and asserts top alignment, optical icon edges, and item proximity with geometry.js.

Completion check: `npx vitest run tests/unit/recycle-bin.test.js; npx playwright test tests/e2e/bin-selection.spec.js`
