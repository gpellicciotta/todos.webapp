## Technical Specifications

### Design Source
- The design is [ui-wireframes-proposal.html](../T0320-head-the-task-editor-with-a-status-icon/ui-wireframes-proposal.html), approved on 2026-11-30.
- See the screen Task editor · History, states Short history and Long history.
- Move the rules this task needs from the page's `PROPOSED_CSS` block into `src/css`, built from semantic tokens.
- Use T0320's day formatter for every date: Today, Yesterday, or a date with its year; the exact time in a tooltip.

### Summary Section
- A two-column table of muted `--text-sm` rows, names left and values right:

  | Row          | Value                                                      |
  | :----------- | :--------------------------------------------------------- |
  | Created      | the creation day, such as "17 Jul 2026"                    |
  | Last updated | the day of the last change, such as "Today"                |
  | Occurrences  | "124 · [completed icon] 62 (50%) · [failed icon] 61 (49%)" |
  | Events       | "497 · 372 logs"                                           |

- The completed and failed icons are the status icons, in their status colors, with visually hidden words.
- Shares are of all occurrences, the open one included, rounded to whole percents.
- **[Decided]** The user chose on 2026-11-30 to count from the local stores, also while connected.
  The counts may lag until sync completes; no server change.
- Refresh, renamed from "Refresh history", ends the section at the right and reloads the history and the counts.
- The owner line of `TSK-12` stays as a row when connected.

### Occurrences Section
- A filter row: "From #" and "to #" number inputs, each wide enough for four digits.
  By default they hold the current occurrence number minus 4, at least 1, and the current number.
- The list shows matching occurrences, newest first, each in two lines:
  - Line 1, in columns: the number, such as "#124", in muted text; the outcome; the day, at the right.
  - Line 2: the progress, such as "1,720 / max 1,600 kcal".
- The notes of an occurrence stay listed under it, as today.

### Events Section
- A filter row: Type on one line, then From and to date inputs on one line, also at 390 px.
- Type options and the event types they match:

  | Option       | Event types                                  |
  | :----------- | :------------------------------------------- |
  | All types    | every type                                   |
  | Log          | `log`                                        |
  | Undo         | `undo-log`                                   |
  | Start        | `start`, `unstart`                           |
  | Tick         | `complete`, `uncomplete`                     |
  | Cancel       | `cancel`                                     |
  | Reopen       | `reopen`                                     |
  | Edit         | `edit-task`, `edit-lifecycle-rules`          |
  | Period ended | `roll-over`, `expire`, `end-recurrence`      |
  | Created      | `create`                                     |

- By default the filter holds Log, 3 days before today, and today, in the task's timezone.
- The list shows matching events, newest first, each in two lines:
  - Line 1, in columns: the type, the author, and the day, at the right.
  - The author reads You, Collaborator, or Former member, as the editor's other author labels do.
  - Line 2 and on: the details, such as "640 kcal · 1 check", then the entry's comment in muted text.
  - The comment wraps over several lines and keeps any line breaks.
- An undone log stays listed, struck through.
- Events drop the occurrence number column.

### Paging
- **[Decided]** The user chose on 2026-11-30: each list shows its first 20 matches, then Load more adds 20.
- Changing a filter resets its list to 20; Refresh keeps the number shown.
- Reading further server pages stays limited to the rows shown, as today.

### Declared Files
- src/js/views/task-history.js
- src/css/views.css
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js

### Tests
- Unit: the Summary shows Created, Last updated, Occurrences with shares, and Events with the log count, from local stores.
- Unit: the occurrence filter defaults to current minus 4 through current, and clamps at 1.
- Unit: the event filter defaults to Log from 3 days ago until today, and each type option matches its mapped types.
- Unit: a filter with more than 20 matches shows 20 and Load more; a filter change resets to 20.
- Unit: an event with an amount, a check, and a multi-line comment renders all of them in its details.
- Integration: in task-editor.spec.js, History shows the Summary, filters a range of occurrences, and switches events to All types.
- Integration: wireframes.spec.js passes with the updated History screen and no page-level style block.

Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 6 files, 550 lines
Size note: the summary, filters, and items share one rendering pass in task-history.js; splitting them would rewrite it twice.
