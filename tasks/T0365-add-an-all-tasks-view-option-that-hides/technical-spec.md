## Technical Specifications

### Behavior
- Design source: the All tasks View options wireframe and the grouping rule approved in T0363.
- The option is an All tasks view option, such as `hideListsWithoutOpen`, stored only when true.
- The checkbox shows in the Group by section only while the grouping is List; other groupings ignore the stored value.
- `groupTasks(tasks, 'list', ctx, all)` leaves out a list group when none of the list's tasks among `all` is `ready` or `in-progress`.
  - It counts before filters, so a finished task matching the filters does not keep its list's group.
  - No list follows the same rule over tasks in no list.
- Reset clears it.

### Declared Files
- src/js/core/query.js
- src/js/views/view-controls.js
- src/js/views/all-tasks.js
- docs/specs/ui-design.md
- tests/unit/query.test.js
- tests/unit/view-controls.test.js
- tests/e2e/all-tasks.spec.js
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/query.test.js` leaves out list groups and No list without open tasks only while the option is on.
- Unit: `tests/unit/view-controls.test.js` shows the checkbox only while grouped by List, and covers persistence and Reset.
- Integration: `tests/e2e/all-tasks.spec.js` groups by List, ticks the option, and sees a list of finished tasks leave, at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js` and `npx playwright test tests/e2e/all-tasks.spec.js` pass.
