## Technical Specifications

### Requirements
- R1: Blank hours and 60 or more whole minutes are valid, for example 135 minutes.
- R2: Leaving Minutes then shows 2 in Hours and 15 in Minutes.
- R3: Saving without leaving the field, such as with Enter, stores the same duration.
- R4: With Hours filled, minutes above 59 stay a field error.
- R5: In the time target, the `0` the editor fills into Hours counts as blank (**[Decided]**).
  The editor always shows `0` for targets under one hour, so R1 would otherwise never apply.
- R6: In time entries, a typed `0` in Hours counts as filled (**[Decided]**).
- R7: The other limits stay: whole numbers, at least 1 minute, and the existing maximum.
- R8: Three typed digits stay readable in Hours and Minutes.
- R9: Error messages say that the 59 limit applies beside hours only.

### Scope
- R1 to R4 apply to quick entry, Status Add entry, entry editing, and the time target.
- The minutes inputs drop `max="59"`, since the limit depends on Hours.
- Clearing Hours alone does not move minutes in time entries; leaving Minutes or saving does.

### Declared Files
- src/js/views/entry-form.js
- src/js/views/task-editor.js
- src/css/views.css
- src/js/version.js
- src/service-worker.js
- scripts/sw-precache-hashes.json
- package.json
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/quick-log.test.js
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js
- tests/e2e/list.spec.js

### Tests
- Unit: `parseEntry` and the entry form carry minutes with blank hours, and reject them beside hours.
- Unit: the time target carries minutes with blank or `0` hours and saves the total seconds.
- Integration: in the browser, leaving Minutes shows hours and minutes in Add entry and the time target.

Completion check: `npx vitest run`, `npm run lint`, `node scripts/check-sw-version.mjs`, and the task-editor, list, quick-log-food, all-tasks, sync, and wireframes specs.

Size estimate: 12 files, 150 lines
Size note: one behavior; version, service worker, and hash files are release bookkeeping.

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
