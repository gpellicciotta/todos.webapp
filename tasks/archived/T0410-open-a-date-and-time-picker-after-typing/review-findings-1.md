---
task: T0410
round: 1
verdict: rejected
blocking: 3
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-09T07:18:40Z
---
# Review Findings: Task T0410 (Round 1)

## Summary
Review by Claude at the owner's request, with the owner's remarks. Three blocking findings: picker width, reopening on a filled value, and the date picker for a repeat rule.

## Findings

### 1. The date and time fields are too wide (blocking)
- The picker spans the whole width of the add field: `.add-bar__popup` stretches with `inset-inline: 0`, and `.due-picker__field` grows with `flex: 1 1 8rem`.
- Size the picker to the horizontal space its date input, time input, and Set button need, at 390 and 1280 px.
- Keep it left-aligned with the add field, and keep it within the viewport at 390 px.
- Assert the width and alignment with `tests/e2e/geometry.js` at both widths.

### 2. A filled or partly filled due value must still offer the picker (blocking)
- `syncPicker` in `src/js/views/add-bar.js` opens the picker only while `tag.value.trim() === ''`, and `open()` always empties both inputs.
- Open the picker whenever the caret is inside a `[due: ...]` tag, whether the value is empty, partly typed, or complete, such as `[due: tomorrow 9am]` or `[due: 2027-01-04]`.
- Fill the date and time inputs from the part of the value the parser reads, so the picker offers to change it; leave an input empty for a part that is missing.
- Choosing a value replaces the whole tag text, as for other tags. Escape still writes nothing.
- Add unit and Playwright cases for an empty, a partly filled, and a complete tag.

### 3. The picker must also open for the date after `from` in `[repeat:` (blocking)
- `[repeat: every 2 weeks from ` leaves the bracket open for a date, but no picker opens there, and neither for `until` or `starting`.
- Open a date picker, with no time input, when the caret is in the date of a `from`, `starting`, or `until` clause of a `[repeat: ...]` tag, whether the date is empty, partly typed, or complete.
- Choosing a date writes `yyyy-mm-dd` at that place and keeps the rest of the tag; Escape writes nothing.
- A rule that ends in `from ` or `until ` from the suggestions opens the picker at once.
- The design text in `docs/specs/ui-design.md`, the wireframe in `docs/design/ui-wireframes.html`, the tutorial, and the technical spec must name this case.
- Add unit and Playwright cases for `from`, `until`, and a filled date, at 390 and 1280 px.
