## Technical Specifications

### Design Source
- The design is [ui-wireframes-proposal.html](../T0320-head-the-task-editor-with-a-status-icon/ui-wireframes-proposal.html), approved on 2026-11-30.
- See the screens Task editor · Status (states Over a limit and Time goal), Notes, and Configuration.
- Move the rules this task needs from the page's `PROPOSED_CSS` block into `src/css`, built from semantic tokens.

### Status Tab: Log Form
- The form always shows Amount, Time spent, Check, and Comment, then Log; the goal's own measure comes first.
  An amount goal shows "Amount ({{unit}})", Time spent, Check; a time goal shows Time spent, Amount, Check.
- Drop the "+ Time spent", "+ Amount", and "+ Check" buttons and their reveal state.
- Rename "Label (optional)" to "Comment"; it stays a single-line field of 100 characters here (`TSK-21`).
  T0326 later turns it into a multi-line field of 500 characters, once the service accepts that.
- One entry still holds any mix of the fields, and the confirm above 12 hours stays.

### Duration Field
- No browser input takes a duration: `type="time"` is a time of day, limited to 23:59, with AM/PM in some locales.
- One label, then two number inputs side by side, each wide enough for two digits, with "h" and "min" units after them.
- The inputs and units align to the right, so "min" ends level with the Amount box and the Check box.
- The group is a `role="group"` named by its label; each input has its own accessible name, Hours and Minutes.
- Minutes allow 0 to 59; hours keep today's limits.
- Configuration's Target uses the same field for time goals.

### Notes Tab
- The add field drops its visible label and spans the editor width.
- A visually hidden label still names it "Add or search notes".

### Configuration Tab
- Goal is a drop-down of Check, At least, and At most; Recurrence is a drop-down of Never, Day, Week, Month, and Year.
- Each drop-down sits beside its bold section heading, which labels it.
- Behavior stays as today: a first recurrence choice sets every 1 and the browser timezone; Never stops the recurrence.
- The task's lists follow the Add to list field, in the control column, as removable chips.
- The chips keep the normal chip height, `--space-6`, with a small remove icon.
- Each remove button keeps a 44 by 44 px hit area through an invisible extension.
  Chip rows space far enough apart that hit areas never overlap.

### Declared Files
- src/js/views/task-editor.js
- src/js/views/notes.js
- src/css/views.css
- src/css/app-components.css
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js

### Tests
- Unit: the Log form renders Amount, Time spent, Check, and Comment without "+" buttons, the goal's field first.
- Unit: an entry mixing an amount, time, a check, and a comment posts one log with all of them.
- Unit: Goal and Recurrence drop-downs save the same rule edits as the segmented controls did.
- Unit: list chips render after the Add to list field, and remove still works.
- Integration: in task-editor.spec.js, logging 1 h 30 min with a comment adds one entry; the "min" unit ends level with Amount.
- Integration: wireframes.spec.js passes with the updated screens and no page-level style block.

Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 8 files, 400 lines
Combined task: the Status, Notes, and Configuration changes share the editor's field layout and one wireframe update.
