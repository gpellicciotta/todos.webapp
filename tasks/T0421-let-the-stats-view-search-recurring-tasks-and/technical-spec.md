## Decisions
- **[Decided]** A search field heads the overview. It filters rows by description, ignoring case, while the user types.
- **[Decided]** Rows without a match leave a "No matching tasks." line; the field keeps focus.
- **[Decided]** The typed text survives opening a task and returning, for the session.
- **[Decided]** A row now opens `#/stats/{{task-id}}` instead of the task editor.
- **[Decided]** The one-task screen holds, in order:
  - An `All recurring tasks` link back to the overview.
  - The task description as heading, with an `Open task` link to the editor.
  - The existing content of `createTaskStats` in `src/js/views/task-stats.js`, reused unchanged.
- **[Decided]** A table period, or Enter on a chart column, opens the editor on Status at that period.
- **[Decided]** A one-off, cancelled, deleted, or unknown task ID replaces the address with `#/stats`.
- **[Decided]** Close Stats and Escape leave the view from both screens, as today.
- The user menu item stays marked current on both screens.
- Requirement `STAT-7`: Users search the recurring tasks in the Stats view and select one to see its stats.

### Declared Files
- src/js/views/stats.js
- src/js/views/task-editor.js
- src/js/ui/router.js
- src/js/app.js
- src/css/app-components.css
- docs/specs/ui-design.md
- docs/requirements.md
- docs/design/ui-wireframes.html
- tests/unit/router.test.js
- tests/e2e/stats.spec.js
- tests/e2e/wireframes.spec.js

### Tests
- Unit: `#/stats/{{task-id}}` parses to the Stats view with the task ID.
- Integration: search filters rows; a row opens the stats; back, `Open task`, and a table period navigate correctly.
- Integration: a one-off task ID lands on the overview; local mode shows the same figures.
- Geometry: assert top alignment, icon edges, and proximity with `tests/e2e/geometry.js` at 390 and 1280 px.

Size estimate: 11 files, 450 lines

Size note: search, selection, and the one-task screen are one path; none is usable alone.

Completion check: npx vitest run tests/unit/router.test.js && npx playwright test stats wireframes
