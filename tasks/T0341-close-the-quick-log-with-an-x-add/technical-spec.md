## Technical Specifications

### Design Source
- The design is [foods-proposal.html](../archived/T0337-add-a-foods-setting-off-by-default-that/foods-proposal.html), approved by the owner on 2026-12-01.
- Open it from a checkout; it links the app stylesheet by relative path.
- Move the rules this task needs from the page's `PROPOSED_CSS` block into `src/css`, built from semantic tokens.
- Update `docs/design/ui-wireframes.html` with this task's screens and states; it keeps no page-level style block.
- This task adds or changes UI, so its review is human (AGENTS.md).
- Screens: Quick log, states Form and Unusual value; Task editor, states Over a limit, Entry removed, and Time goal.

### Quick Log
- The title row ends with an × icon button, "Close the quick log", with the tooltip "Close".
- The × glyph, not its 44 px target, lines up with the right edge of the buttons below.
- It shows in every state, also while asking about an unusual value; Escape still closes.
- Cancel goes. + More goes: the form shows the goal's own field, then **Comment**, always.
- **[Decided]** Other measures, such as an Amount on a time goal, are logged from the task editor, whose Log form shows every field.
- Buttons keep their words on one line; the row wraps instead.

### Check & Log
- Both forms drop the Check checkbox and end with **Check & Log**, secondary, beside **Log**, primary.
- **[Decided]** Check & Log posts what the fields hold plus a check; with empty fields it posts only a check.
- The nothing-to-log error still applies to Log.

### Entries
- Line 1: the day, the value, the author while connected, and an × button at the right.
- Line 2: the comment, muted, keeping its line breaks; an entry without a comment has one line.
- The × button has the tooltip "Remove this entry" and the label "Remove {{value}}".
- Removing hides the entry and updates the total; a toast reads "Removed {{value}}." with **Undo**.
- **[Decided]** The `undo-log` posts when the toast closes without Undo, so Undo restores the entry with its own time.
  Closing the editor or leaving the page posts pending removals at once.
- Readers without the right to change the task see no × buttons, as they see no Undo today.

### Declared Files
- src/js/views/quick-log.js
- src/js/views/task-editor.js
- src/css/app-components.css
- docs/requirements.md
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/quick-log.test.js
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js
- tests/e2e/list.spec.js
- CHANGELOG.md
- src/service-worker.js

### Tests
- Unit: the quick log has an × in every state and no Cancel or + More; Comment shows for every goal.
- Unit: Check & Log posts the values with a check, or a check alone; Log without values reports the error.
- Unit: an entry shows its comment on a second line; × hides it, Undo restores it, and the toast's end posts one `undo-log`.
- Integration: in task-editor.spec.js, removing an entry and pressing Undo leaves it in place with its time.
- Integration: in list.spec.js at 390 px, the quick log's × glyph ends level with Log.

Completion check: `npx vitest run tests/unit/quick-log.test.js tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/list.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 12 files, 450 lines
Size note: both log forms and the entries share one log model; changing them together keeps the forms alike.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
