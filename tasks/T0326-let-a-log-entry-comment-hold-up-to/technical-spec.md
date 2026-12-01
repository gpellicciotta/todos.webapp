## Technical Specifications

### Context
- The user decided on 2026-11-30 that the Log form's Comment, the entry's `label`, becomes multi-line with a higher limit.
- **[Decided]** The new limit is 500 characters, the same as a task description.
- The service limit is 100 today; todos.server T0321 raises it to 500 and keeps line breaks.
- **[Decided]** On 2026-12-01, under the owner's delegated authority, the prerequisite moved from merge to release.
  Server T0321 is merged; build and merge this task locally now.
  Release or push no webapp build holding it before todos.server 5.1.0 with schema 0.23 is deployed.
  Webapp task T0335, suspended until that deployment, gates the webapp release.

### Changes
- Log form: Comment becomes a text area of a few rows, with a counter such as "120 / 500" past 400 characters.
  Enter adds a line break; Log stays the submit action.
- Raise 100 to 500 in `src/js/store/tasks.js`, `src/js/core/backup.js`, `src/js/views/quick-log.js`, and the task editor's check.
  Update the error text to "A comment holds at most 500 characters."
- Keep line breaks inside a comment; trim only its start and end.
- The quick log keeps a single-line field; it accepts up to 500 characters too.
- Status entries and History events show comments with their line breaks, using `white-space: pre-line`.
- `docs/requirements.md` TSK-21 reads "an optional comment of 500 characters".
- `docs/specs/backup-format.md` states the new label limit; older backups stay valid.

### Declared Files
- src/js/views/task-editor.js
- src/js/views/quick-log.js
- src/js/store/tasks.js
- src/js/core/backup.js
- docs/requirements.md
- docs/specs/ui-design.md
- docs/specs/backup-format.md
- tests/unit/task-editor.test.js
- tests/unit/store-tasks.test.js
- src/css/app-components.css
- tests/unit/backup.test.js
- tests/unit/quick-log.test.js
- tests/e2e/task-editor.spec.js
- CHANGELOG.md

### Tests
- Unit: the store accepts a 500-character label with line breaks and refuses 501 characters.
- Unit: backup import accepts 500 characters and refuses 501.
- Unit: the Log form posts a comment with its line breaks; the entry shows them.
- Integration: in task-editor.spec.js, logging a two-line comment shows both lines in Status and History.

Completion check: `npx vitest run tests/unit/task-editor.test.js tests/unit/store-tasks.test.js tests/unit/backup.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
Size estimate: 9 files, 120 lines
Size note: one limit spans the store, backup, form, quick log, and docs; splitting would leave them disagreeing.
