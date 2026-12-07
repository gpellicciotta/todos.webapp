### Declared Files
- src/js/views/records.js
- src/js/views/task-editor.js
- src/js/views/task-history.js
- src/js/views/task-list.js
- src/js/views/quick-log.js
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/quick-log.test.js
- tests/unit/task-editor.test.js
- tests/e2e/sharing.spec.js
- tests/e2e/wireframes.spec.js
- tests/e2e/task-editor.spec.js
- tests/unit/records.test.js
- src/css/app-components.css
- src/demo/visual-style-gallery.html
- src/service-worker.js

### Specification
- **[Decided]** The style comes from the period's shape, not the rules, so old occurrences stay right after a rule edit.
  `periodDays` returns `style` next to `oneDay`; periods are calendar-aligned, as `local-store.md` Recurrence says.
- Styles and text, in the task timezone and locale order:
  - `clock`, one calendar day: `12:00`.
  - `weekday`, Monday to Sunday: `Sat, 12:00`.
  - `day`, 1st to last day of one month: `21`.
  - `date`, 1 January to 31 December: `21 Dec`.
  - `full`, any other multi-day period, including one-off and multi-unit intervals: `2026-12-21 12:00`.
- The `<time>` tooltip stays the full date, such as `Sat 21 Dec 2026, 12:00`.
- The entry time column widens to 8.5rem, and 15rem with an author, so `2026-11-16 19:10 · Collaborator` stays whole.
- Quick entry takes `timeStyle` in place of `oneDay`; it defaults to `clock`.

### Tests
- Unit: `periodDays` returns the style of a day, week, month, year, 2-week, and one-off period; `recordTime` renders each style.
- Integration: Status, History, and quick entry of a weekly shared task show `Mon, 19:10 · Collaborator`.

Completion check: `npx vitest run tests/unit/records.test.js tests/unit/quick-log.test.js tests/unit/task-editor.test.js`
