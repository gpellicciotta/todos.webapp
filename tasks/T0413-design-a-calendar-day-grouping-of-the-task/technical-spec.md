## Technical Specifications

### Declared Files
- docs/design/ui-wireframes.html
- docs/specs/ui-design.md
- docs/requirements.md
- tests/unit/wireframes.test.js
- tests/e2e/wireframes.spec.js

Only the wireframe page changes UI. `src/` stays untouched: build tasks follow after the human review of this one.

### Why
`docs/comparing-with-google-products.md` in the server repository lists "an agenda view that groups open tasks by day" as a priority 2 improvement.
All tasks already groups by Due date, but into buckets: Overdue, Earlier, Today, Tomorrow, This week, Later, and No due date (`VO-12`).
Everything after this week lands in one Later group, so the user cannot see what is due on a given day.
The owner proposed a Group by option, "Calendar day", with one group per day.

### Proposed Design
Written as a proposal for the reviewer; every item can be changed in review.

- Group by gains "Calendar day" after "Due date": None, List, Due date, Calendar day, Status (`VO-9`). The task view and every list view offer it (`LV-11`).
- Groups: one per calendar day that holds a task, in date order, then "No due date" last. Days without tasks get no group, as for every grouping ("empty groups are left out").
- Day header: the 32 px group header of `VO-10`, named "Today", "Tomorrow", or the weekday and date, such as "Wed 11 Dec"; a day outside the current year adds the year.
  The count follows the rule of the other groups ("6 of 10" while search or filters hide tasks). The whole header collapses the group (`VO-15`).
- Which days and the past: the first group is Overdue, the existing group, holding every open task due before today; finished tasks due before today stay in Earlier.
  Calendar day groups then start at today. Reason: one header per past day would bury today under a stale pile.
  The owner's variant (the first day is the due date of the oldest task shown, so every past day gets its own group) is drawn as a second state for comparison.
- Sort by stays available. It orders the tasks inside each day, as for every grouping (`VO-10`); the order of the days is fixed by the date.
  Disabling Sort by would remove the one control that orders a day's tasks, and the group order does not need it.
  Entering the grouping from the default sort switches Sort by to Due time ascending, which suits a day; this follows the List grouping, which adds Manual order, and leaving the grouping returns to the default sort. A sort the user chose stays.
- Rows inside a day show the due time when the task has one, so the clock time is visible without a second column. Tasks without a due time come last in their day (`TV-10`).
- A recurring task goes by the last day of its period, as in the Due date grouping; a weekly task shows on its Sunday.
- A task appears once, since a due time is one day, even when it is in several lists.
- Days follow the device timezone and the minute tick that moves Today at midnight, as the Due date grouping does.
- The choice persists per view and follows the account while connected (`TV-12`, `SYN-13`). The subtle line reads "Grouped by Calendar day".
- Empty states: with no task that has a due date, only "No due date" shows, and the info line says so as it does for any grouping.

### Open Points for the Reviewer
Defaults below are used in the wireframes unless the review changes them.
- Sort by: stays enabled inside each day (default), is disabled, or is disabled and replaced by a fixed due time order.
- Past days: one Overdue group (default) or one group per past day, as the owner proposed.
- Entering the grouping switches the sort to Due time ascending (default yes), or leaves the sort alone.
- Far future: every day with a task gets a group (default, since groups collapse), or days past a horizon of 14 days fold into one Later group.
- Show empty days for the next 7 days, as a planning aid: off (default), or a checkbox in the view options.
- Today header emphasis: the header carries a quiet marker (default) or looks like any other day.

### Design Alternatives
- **A.** A Calendar day option of Group by, in the task and list views (chosen): reuses view options, filters, collapse, persistence, and the subtle line.
- B. A dedicated Agenda or Upcoming destination in the navigation: more discoverable, but it costs a bar item and duplicates the view controls.
- C. A saved preset "Upcoming" that sets filters and grouping together: needs a presets feature that does not exist.
- D. A month grid like a calendar app: heavier, and the calendar feed already serves calendar apps.

### Wireframe States
In the All tasks screen and the view options, at 390 and 1280 px, light and dark:
- Grouped by Calendar day: Overdue, Today, Tomorrow, a later weekday, a date in the next year, and No due date, with one row showing a due time.
- A collapsed day group.
- The owner's variant: past days as their own groups.
- No task with a due date: only No due date.
- View options with Group by set to Calendar day, Sort by enabled, and the subtle line text.

### Tests
- Unit: the wireframe page lists the new states and the labels "Calendar day" and "Grouped by Calendar day", and the new requirement appears in requirements.md and ui-design.md.
- Integration: a Playwright spec opens each state at 390 and 1280 px and asserts, with geometry.js, top alignment of header name and count, optical icon edges of the chevron, and proximity of a day header to its first row against the previous group.

Completion check: `npx vitest run tests/unit/wireframes.test.js; npx playwright test tests/e2e/wireframes.spec.js`
