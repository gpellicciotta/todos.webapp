## Technical Specifications

### Behavior
- The layout follows the alternative chosen in T0354 and the History Tab section of docs/specs/ui-design.md.
- Filter: From and To dates in the task timezone; an occurrence matches when its period overlaps the range.
  Default: from the first day of occurrence (current − 4), or occurrence 1, through today.
- Paging: 20 occurrences per page; Load more adds 20; filter changes reset paging; Refresh keeps the count.
- Entries: `log` events of the occurrence that no `undo-log` targets, newest first.
  Each shows time, values (`entryWords`), author when connected, and the multiline comment.
- Markers: `edit-lifecycle-rules`, `cancel`, and `reopen` events of the occurrence, with author and time.
  Rule edits read old → new for each changed field, such as "Goal: max 1,500 → max 1,600 kcal".
- Notes: as today, newest first, following note changes without a refresh (`NOT-6`).
- Summary: Created, Last updated, Owner when connected, Occurrences with shares, and Entries (live logs).
- Reading: while connected, page through `/occurrences` and `/events` until the shown occurrences hold all their events.
  Otherwise, or when the server fails, read the local stores and say so, as today.
- Remove `EVENT_LABELS` and the event type choices unless other modules still import them.

### Declared Files
- src/js/views/task-history.js
- src/js/views/task-editor.js
- src/css/views.css
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js
- tests/e2e/editor-spacing.spec.js
- docs/tutorial/getting-started.md

Size estimate: 7 files, 650 lines
Size note: one view rewrite with its tests; splitting would leave a History tab that half-matches its spec.

### Tests
- Unit: in `tests/unit/task-editor.test.js`, the date filter overlap and default, undone entries hidden, rule markers, notes per occurrence, entry count in Summary, and Load more.
- Integration: in `tests/e2e/task-editor.spec.js`, a daily kcal task with three logs and one undo on a past day shows that day's live entries summing to its total, plus a goal-change marker, at 390 and 1280 px with geometry.js checks.

Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/editor-spacing.spec.js` pass.
