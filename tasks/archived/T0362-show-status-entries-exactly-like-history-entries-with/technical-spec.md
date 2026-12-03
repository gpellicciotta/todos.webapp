## Technical Specifications

### Design
- A new `records.js` module holds the record look shared by History and Status:
  - `periodDays` tells whether an occurrence's period is one day;
  - `recordAuthor` names You, Collaborator, or Former member;
  - `recordItem` builds `li.record` with `.record__time` (time and " · author"), `.record__text`, and `.record__comment`.
- History and Status entries both build their records with `recordItem`, in a `ul.records` list.
- Status inserts its remove button right after `.record__time`; CSS places it at the end of the time line.
- The `.records` rules move from views.css to app-components.css, beside the entries rules they replace.
- A note line reads its date and time first, then its author, such as "Today, 09:40 · You".

### Tests
- Unit: `tests/unit/task-editor.test.js` checks:
  - a Status entry holds time, remove button, text, and comment, with " · You" after the time;
  - the remove button keeps its "Remove 300 kcal" label, and Undo restores the record;
  - a note line starts with its date and clock, then " · " and its author.
- Integration: `tests/e2e/task-editor.spec.js` checks, at 390 and 1280 px:
  - a Status entry has the same sizes, colors, weights, and indents as its History record;
  - the remove button centers on the time line, and the comment stays clear of it.

Completion check: `npx vitest run` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
