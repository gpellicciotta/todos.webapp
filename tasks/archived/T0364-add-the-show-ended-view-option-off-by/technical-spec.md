## Technical Specifications

### Behavior
- Design source: the View options wireframe and the Show ended rules approved in T0363.
- `filterTasks(tasks, filter, ctx)` in src/js/core/query.js gains `filter.showEnded`.
  - Missing or false hides every ended series; true shows them. Stored options keep it only when true.
  - An ended series: `isRecurring(rules)`, `current-occurrence.close-time` not null, and status `completed` or `failed`.
  - A cancelled recurring task is not ended; the Status filter decides it.
- The Show ended checkbox follows Show upcoming in the Filter section of src/js/views/view-controls.js.
- Reset clears it; the info line names it while on, in the form T0363 approved.
- A view renders again when a series ends while it is open, as for a period end (`becameStale`).

### Declared Files
- src/js/core/query.js
- src/js/views/view-controls.js
- docs/specs/ui-design.md
- docs/specs/local-store.md
- tests/unit/query.test.js
- tests/unit/view-controls.test.js
- tests/e2e/all-tasks.spec.js
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/query.test.js` hides an ended completed and an ended failed series by default, shows them with `showEnded`, and keeps cancelled and open recurring tasks.
- Unit: `tests/unit/view-controls.test.js` covers the checkbox, its persistence only when on, Reset, and the info line.
- Integration: `tests/e2e/all-tasks.spec.js` seeds an ended daily task, sees it hidden, ticks Show ended, and sees it return, at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js` and `npx playwright test tests/e2e/all-tasks.spec.js tests/e2e/list.spec.js` pass.
