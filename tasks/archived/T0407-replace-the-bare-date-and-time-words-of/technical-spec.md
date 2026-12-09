## Technical Specifications

Design: [Search and Add](../../../../docs/specs/ui-design.md#search-and-add), requirement `TSK-14`.

### API of `parseQuickAdd(text, {now, lists})`
- Returns `{description, due, dateOnly, lists, recurrence, warnings}`.
- `recurrence` is `null` or `{unit, interval, startDate, endDate, endCount}` (dates as `yyyy-mm-dd`) with `unit` in day, week, month, year.
  Timezone stays with the caller, which knows the browser zone.
- `warnings` holds one entry per unreadable or conflicting tag: `{tag, reason}`, with `reason` of `unreadable` or `repeat-has-no-due`; each also carries the tag text for the toast.
- Bare words never set anything: `tomorrow`, `18:00`, `daily` stay in the description.
- Tags are `[name]`, `[list: name]`, `[due: when]`, and `[repeat: rule]`; the keyword is case-insensitive, spaces around the colon are optional.
- Keywords come from one table of words per keyword (`due`, `repeat`, `every`, `until`, `for`, `times`, weekday and unit names).
  Only English ships; the table shape lets a later task add languages.
- A `[due: ...]` reads a date, a time, or both in either order, with the existing rules of `readDate` and `readTime`.
- A `[repeat: ...]` reads `daily|weekly|monthly|yearly` or `every [N] unit[s]`, then optionally, in any order, `from yyyy-mm-dd` or `starting yyyy-mm-dd`, `until yyyy-mm-dd`, and `for N times`.
  A start after the end date is unreadable.
  Interval is 1 to 99; an end count is a whole number of at least 1; an end date is a valid calendar date.
  Cron expressions are unreadable.
- Only the first `[due:]` and the first `[repeat:]` count; later ones stay text. A `[due:]` next to a `[repeat:]` stays text and warns.
- An unreadable tag stays in the description with its brackets and adds a warning.
- The keyword wins: `[due: tax]` is never a list, while `[list: due: tax]` names the list `due: tax`; `[list: x]` with no such list stays text and warns.
- A `\[` keeps the bracket as text. Existing list matching, escaping, and the empty-description rule stay.
- Keep `listQueryAt` and `tagKey`; export `tagAt(text, caret)` returning `{start, query, keyword|null, value}` for T0409 and T0410.

### Declared Files
- src/js/core/quick-add.js
- tests/unit/quick-add.test.js

### Tests
- Unit: bracket tags set due, repeat, and lists; bare words stay text; unreadable, duplicate, and conflicting tags warn and stay.
- Unit: every repeat form, the `from`, `starting`, `until`, and `for` clauses in any order, `[list: ...]`, interval bounds 0 and 100, cron text, escapes, accents, and the empty-description rule.
- Integration: none (the parser is pure; T0408 integrates it into the add bar and runs the end-to-end scenario).

Completion check: `npx vitest run tests/unit/quick-add.test.js` in PowerShell
