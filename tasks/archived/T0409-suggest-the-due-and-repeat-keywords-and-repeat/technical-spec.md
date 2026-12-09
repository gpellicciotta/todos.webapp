## Technical Specifications

Design: [Search and Add](../../../../docs/specs/ui-design.md#search-and-add). Needs T0408; uses `tagAt` of T0407.

- Typing `[` lists addable lists first, then the keywords `due:`, `repeat:`, and `list:`, filtered by the typed text, in the existing option list.
- Choosing a keyword writes `due: ` or `repeat: ` after the bracket, keeps the caret there, and keeps the list open.
- After `[repeat: ` the options are daily, weekly, monthly, yearly, every 2 weeks, every 2 weeks from, every month until, and every year; choosing one
  writes its text and the closing `]`. After `[due: ` the options are today, tomorrow, and the next weekdays.
- The suggestion words come from the same word table as the parser, so a later language adds both at once.
- Keep the focus rules: Enter, Tab, arrows, and Escape work as they do for list options, and a `\[` opens nothing.

### Declared Files
- src/js/views/add-bar.js
- src/js/core/quick-add.js
- tests/unit/add-bar.test.js
- tests/e2e/add-bar-lists.spec.js

### Tests
- Unit: suggestions for `[`, `[d`, `[due: `, `[repeat: `, and an escaped bracket; the written text round-trips through the parser.
- Integration: Playwright types a bracket, picks a keyword and a rule by keyboard, adds, and checks the stored task.

Completion check: `npx vitest run` and the add-bar Playwright spec (tests/e2e/add-bar-lists.spec.js), in PowerShell
