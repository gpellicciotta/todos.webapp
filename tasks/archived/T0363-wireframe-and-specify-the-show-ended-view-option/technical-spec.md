## Technical Specifications

### Decisions Taken With the User
- Show ended is off by default: ended series leave every view until the user ticks it.
- Lists without open tasks hide in two places: All tasks list groups and the sidebar.

### Definitions
- An ended series is a recurring task whose current occurrence is closed with status `completed` or `failed`.
  The `end-recurrence` event closed it, so no period follows (see docs/implementor-faq.md, Recurring tasks).
- A user-cancelled recurring task is `cancelled`; the Status filter already governs it, so Show ended ignores it.
- A list without open tasks has no task in `ready` or `in-progress`, as the open count of src/js/core/list-counts.js counts.

### Controls to Wireframe
- View options, Filter section: a "Show ended" checkbox after "Show upcoming", in All tasks and list views (`TV-16`).
  - It persists with the view options and counts as a change for Reset (`VO-8`) and the info line.
- View options of All tasks, Group by section: a "Hide lists without open tasks" checkbox, shown only while grouped by List.
  - **[Decided]** Off by default, so groups behave as today until the user ticks it.
  - It leaves out a list group whose list has no open task, even when finished tasks match the filters.
  - No list follows the same rule.
- Settings, a new Sidebar section: a "Hide lists without open tasks" switch.
  - **[Decided]** Off by default; the Lists screen always shows every list, since it manages them.
  - The current list always shows; a hidden list returns as soon as it gains an open task.
  - The sidebar find field still finds hidden lists.

### Answers From the User
- **[Decided]** The Settings switch follows the account while connected, as Make Enter add does (`SYN-13`).
  A download updates the open switch and the sidebar at once.
- **[Decided]** While it hides lists, the sidebar ends its rows with a muted line, such as "3 lists hidden".
  It reads "1 list hidden" for one, and leaves when no list is hidden; it is text, not a control.

### Declared Files
- docs/design/ui-wireframes.html
- docs/specs/ui-design.md
- docs/requirements.md
- tests/unit/wireframes.test.js
- tests/e2e/wireframes.spec.js

### Tests
- Unit: `tests/unit/wireframes.test.js` finds the Show ended and Hide lists controls in their wireframe screens.
- Integration: `tests/e2e/wireframes.spec.js` opens the View options and Settings wireframes and checks the new controls at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
