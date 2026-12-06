## Technical Specifications

### Source
- `../T0374-wireframe-and-specify-the-entry-form-quick-entry/design/design-notes.md`: read "Corrections (U2)", "One Entry Form", "Status Actions", "Food Entry", and "Changes Outside the Webapp".
- `../T0374-wireframe-and-specify-the-entry-form-quick-entry/design/proposal.js`: the `statusScreen` and `historyScreen` states; `shots/` shows them.
- T0374 specified the entry form, quick entry, and food parts; reuse its rules and helpers.

### Decisions Taken With the Owner
- **[Decided]** Every past entry can be corrected, at any age, even when that changes a past verdict.
  The service limits late events to 7 days today; dropping that limit is a service change requested separately.
  The client's 24-hour grace rule goes (T0376).
- **[Decided]** Status moves between periods with ‹ and ›, and Today when away from the current one.
  - The current period reads like "Today, Tue 17 Nov" or "This week, 16 – 22 Nov".
  - A past period shows only its date, such as "Mon 16 Nov" or "9 – 15 Nov", so it keeps one line.
  - Each period shows its progress box; a verdict goes on the box's second line, such as "Completed: reached on Sat 14 Nov."
  - Its entries follow, with Edit and Remove; Select turns them into check boxes with "Remove {n} entries" and Done.
  - No "Total" line: the progress box shows the total.
- **[Decided]** Add entry is a right-aligned button; it opens the quick entry box in place, titled "Add entry" or "Add entry on 9 – 15 Nov", with a close button.
  - It holds the measure's parts, Time spent on any measure except Time spent, Comment, and When.
  - When is a chip with Now, Earlier today, Yesterday, and a date and time; it defaults inside the shown period.
  - A Times task adds a check box: "Counts as done" on an "at least 1" task, "Counts as one" on any other.
    Off logs only the time and comment, such as work on a to-do; it has no hint line.
  - Status allows an entry with only a comment on Amount and Reading tasks; quick entry does not.
- **[Decided]** Editing shows the same fields as adding, filled in, with Cancel and Save where Log sits.
  - An edit posts a new log at the entry's original time, then an undo-log of the old entry; there is no edit event.
  - A save that changes a verdict says so first, such as "Saving changes Mon 16 Nov from Failed to Completed: 1,540 of max 1,600 kcal."
  - Each save and removal shows an Undo toast.
  - A food entry fills the food parts from its food values, with the kcal sum.
    Until the service stores food values, derive them from the comment and the amount.
  - A food no longer in the catalogue keeps its quantity editable from the stored unit kcal, with a short note.
    Another food or unit comes from the current catalogue.
  - An entry without food values, such as an old multi-food entry, edits as a plain kcal number and a comment.
- **[Decided]** Status actions sit under the progress box, at the right:
  - Times, at least 1: Mark started and Check off; once done, Mark not done.
  - Times, at least N: Log one; the checks stepper goes, since Remove on an entry replaces its minus.
  - A failed one-off: Reopen. Cancel stays in the Danger zone.
  - "Check off previous period" goes: ‹ and Add entry on that period replace it.
  - A goal of None with Mark completed waits for a later decision; specify it as planned, not drawn as live.
- **[Decided]** In History, each occurrence offers Edit entries, a quiet button beside the fold's first group title.
  It opens Status at that period.

### Documents to Update
- docs/requirements.md: `TSK-4` (Status actions), `TSK-16` (the grace sentence), `TSK-17`, `TSK-21`, and `TSK-23`.
  Add requirements for period navigation, corrections at any age, and the verdict warning.
- docs/specs/ui-design.md: Status Tab, History Tab, Shared Editor Rules, Toasts, and Logging Progress.
- docs/design/ui-wireframes.html: the proposal's Status states (today, adding, editing, yesterday, verdict, select, week,
  time without checking off, editing a run, food left the catalogue, old merged food entry, actions) and History Edit entries.

### Declared Files
- docs/design/ui-wireframes.html
- docs/requirements.md
- docs/specs/ui-design.md
- tests/unit/wireframes.test.js
- tests/e2e/wireframes.spec.js

Size note: about 650 lines across the spec documents; splitting them would leave the requirements and wireframes inconsistent.

### Tests
- Unit: `tests/unit/wireframes.test.js` finds period navigation, the Add entry box with When and the check box, and no Total line.
- Unit: `tests/unit/wireframes.test.js` finds the verdict warning, the Status actions without a stepper, and History's Edit entries.
- Integration: `tests/e2e/wireframes.spec.js` opens every new state at 390 and 1280 px, light and dark, without console errors or horizontal scroll.

Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
