## Technical Specifications

### Design Source
- The user approved the design on 2026-11-30 in a wireframe review session.
- [ui-wireframes-proposal.html](ui-wireframes-proposal.html) holds it; open it from the checkout as a file.
- Its `PROPOSED_CSS` block holds draft styles, drawn from the app's tokens; move the rules this task needs into `src/css`.
- T0321, T0322, and T0323 use the same page for their screens.
- Example data in the page treats Tue 17 Nov 2026 as today.

### Heading
- The description line starts with the status icon of the task's row, with the row's colors.
  In progress is blue on track and orange otherwise; Completed is green; Failed is red; others are muted.
- The description keeps its three-line clamp, in `--weight-medium` instead of semibold.
- Under it, indented to the text, the status reads in muted `--text-sm`, such as "In progress, not on track" or "Upcoming".
- The status line leaves the Status tab, which now starts with the window line, such as "Today, Tue 17 Nov 2026".
- The heading updates on every status change, as the Status tab's status line does today.

### Tab Strip
- The tab list sits on a `--color-surface-sunken` band across the full panel width.
- Unselected tabs use muted text; the selected tab gets a `--color-surface` ground, text color, and the primary bar.
- The band is sticky at the top of the scrolling panel body.
- The panel content starts `--space-3` under the band.

### Day Names
- Every date in the task editor reads Today, Yesterday, or Tomorrow in the task's timezone.
  Other days read with their year, such as "15 Nov 2026"; mid-sentence names are lowercase, such as "Starts tomorrow".
- A `title` tooltip holds the full date and clock time, such as "Tue 17 Nov 2026, 12:30".
- This covers Status entries and lines, note times, Configuration's start text, and History dates.
- Dates outside the task editor, such as task rows, stay as they are.
- Put the formatter in one shared module, so T0322 can reuse it.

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
- Unit: the heading shows the row's status icon and words, and follows a status change.
- Unit: the day formatter returns Today, Yesterday, Tomorrow, or a date with its year, and a full tooltip.
- Unit: the Status tab no longer renders its own status line.
- Integration: in task-editor.spec.js, an open editor shows the heading, a pinned tab band, and dated entries with tooltips.
- Integration: wireframes.spec.js passes with the updated editor screens and no page-level style block.

Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 8 files, 350 lines
