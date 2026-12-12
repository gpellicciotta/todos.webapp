## Technical Specifications

### Context
- On 2026-12-12 the owner cancelled T0444 and narrowed Rule 2: Rule 1 comes first.
- Save and Cancel belong only where no close, Undo, or delete reverts a change easily.
- Code follow-ups, in the Backlog until specified: T0449 (food units), T0450 (Task Configuration draft), T0451 (new list Cancel).

### New Rule Wording
Replace the three `**[Decided]**` rule bullets under `### Form Commit Controls` with this wording.
Keep the existing Rule 1 sub-bullets on Escape restore (`field-restore.js`, comboboxes, note draft), which still hold.

- **[Decided]** Rule 1: every change is easy to revert.
  - A one-field edit saves on change, and Escape restores the field to its value on focus.
  - Deleting a big item, such as a task, list, or food, moves it to the bin with an immediate Undo.
  - A change that cannot be reverted easily asks first.
    Examples: permanent delete, Stop sharing, Disconnect, and an invitation that sends email.
- **[Decided]** Rule 2: values that only make sense together, with no easy way back to their original set, commit together.
  - They commit with `Save` and revert with `Cancel`; `Save` is primary, after a secondary `Cancel`.
  - One `Save` and `Cancel` pair for a whole form is better than a pair per section of the form.
  - Rule 2 does not cover entering values that form a new item, when deleting that item is easy under Rule 1.
    Examples: a logged entry, a food unit row, and a due date chosen in the add bar.
  - Closing the panel discards an unchanged edit silently; with changes, it asks `"Discard changes?"` first.
- **[Decided]** Rule 3: creating a standalone item, such as a food or a list, uses a draft with `Cancel` and `Create`.
  - The pair tells the user that nothing exists until `Create`.
  - Closing a changed draft asks `"Discard changes?"` first.
  - An exception, such as creating a task from the add bar, applies only when the result is clear without a draft.
  - An inline add, such as an entry, a note, or an add bar row, names its action alone: `Log`, `Add note`, `Add`.

### Decided Task Configuration Draft
Add these `**[Decided]**` bullets under the rules; T0450 builds them.
- All Task Configuration fields form one draft with one `Save` and `Cancel` pair.
  This covers Description, Lists, Goal, Time target, Recurrence, the Time window, and Overdue.
- The pair sits in a bar fixed to the bottom of the editor panel, shown only while the draft has changes.
- Escape in a changed field restores that field (Rule 1); Escape elsewhere with changes asks `"Discard changes?"`.
- Switching to Status, Notes, or History keeps the draft; the bar shows on Configuration only.
- Closing the panel with changes asks `"Discard changes?"`.
- Delete task and the other Danger zone actions stay immediate, through the bin with Undo.
- Enter saves the draft, except inside a multi-line Description.
- The goal and window hints describe the draft values, not the stored ones.
- The list editor and the existing food editor keep saving field by field: their fields are independent.

### Audit Table Verdicts
Update `#### Form Commit Audit` rows as follows; keep the other rows.

| Row                                                                       | New verdict                                                       |
| :------------------------------------------------------------------------ | :---------------------------------------------------------------- |
| Task Configuration rows (Description to Recurrence, four rows)            | Merge into one row; "Breaks Rule 2: one draft, one pair (T0450)"  |
| Existing food editor: `Units`                                             | "Breaks Rule 1: save on change; drop the pair (T0449)"            |
| New food draft                                                            | "Follows Rule 3": `Cancel` + `Create`; a changed draft asks on close |
| New list draft                                                            | "Breaks Rule 3: add `Cancel` before `Create` (T0451)"             |
| Due and repeat date picker                                                | "Follows Rules 1 and 3": editing the tag reverts it               |
| Quick entry and Status Add entry                                          | "Follows Rules 1 and 3": `×` cancels; Undo on log; Remove offers Undo |
| Quick entry Details and inline entry edits                                | "Follows Rule 1": save offers Undo; its `Cancel` and `Save` stay  |
| Sharing invite confirmation                                               | "Follows Rule 1" stays; the owner kept the confirmation           |

### Other Sections to Fix
- Remove or update text that cites T0444 or claims Cancel on the due picker, Add entry, or quick entry.
- Update the task editor section line on Goal and Recurrence drafts to point at the decided draft design.
- Update the `Form Commit Controls` wireframe list only if a linked state no longer matches; do not add wireframes.

### Declared Files
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html

### Tests
- Unit test: none (documentation only).
- Integration test: none (documentation only; markdownlint is the completion check).

Completion check: `npx markdownlint-cli2 docs/specs/ui-design.md` reports no new findings.

Size estimate: 2 files, 90 lines
