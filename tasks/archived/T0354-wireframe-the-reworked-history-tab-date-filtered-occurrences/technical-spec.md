## Technical Specifications

### Design
- Summary: Created, Last updated, Occurrences with completed and failed shares, and Entries (the live log count).
- Filter: From and To date fields in the task timezone.
  An occurrence matches when its period overlaps the range.
  The default range starts on the first day of the occurrence four before the current one, and ends today.
- Occurrence head: number, outcome, and period; progress below, as today.
- Markers: rule edits, cancel, and reopen inside the occurrence, such as "Goal: max 1,500 → max 1,600 kcal · Sam Roe · 09:12".
- Entries: live entries only, newest first: time, values, author when connected, comment below.
- Notes: the occurrence's notes, newest first, as today.
- Alternative A: every occurrence open.
- Alternative B: each occurrence folds in a `<details>`, whose summary adds counts such as "3 entries · 1 note"; the newest is open.

### Declared Files
- docs/design/ui-wireframes.html
- src/css/views.css
- docs/specs/ui-design.md
- docs/requirements.md

Size estimate: 4 files, 250 lines

### Tests
- Unit: `tests/unit/wireframes.test.js` still passes: screens, links, and icon block.
- Integration: `tests/e2e/wireframes.spec.js` draws every History state on phone and desktop, light and dark, with known classes and no overflow.

Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js -g task-editor-history` pass.
