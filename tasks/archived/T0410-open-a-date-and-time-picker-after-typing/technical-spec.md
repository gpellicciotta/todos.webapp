## Technical Specifications

Design: [Search and Add](../../../../docs/specs/ui-design.md#search-and-add). Needs T0409.

- Whenever the caret is inside a `[due: ...]` tag, empty, partly typed, or complete, the add field opens a small popup with a date input and a time input, placed by the existing option list rules (above the field).
- The inputs show the date and time that the typed value holds; an input the value lacks stays empty.
- Choosing a value replaces the whole tag with `yyyy-mm-dd` and `hh:mm`, closes the popup, and returns the focus to the field.
- When the caret is in the date after `from`, `starting`, or `until` of a `[repeat: ...]` tag, a date picker with no time input opens, also for a rule suggestion that ends in `from ` or `until `.
- Choosing a date writes `yyyy-mm-dd` in place of that date, keeps the rest of the tag, and closes an open tag.
- The picker is as wide as its inputs and Set need, left-aligned with the field, within the viewport and the field.
- Escape closes the popup without writing; the typed syntax stays the single source of the due time and the repeat dates.
- The popup follows the design system tokens, a wireframe is added to docs/design/ui-wireframes.html, and geometry is asserted at 390 and 1280 px.
- Human review: this adds a new UI element.

### Declared Files
- src/js/views/add-bar.js
- src/js/views/due-picker.js
- src/js/core/quick-add.js
- docs/specs/ui-design.md
- docs/tutorial/faq.md
- docs/tutorial/getting-started.md
- src/css/app-components.css
- docs/design/ui-wireframes.html
- tests/unit/due-picker.test.js
- tests/e2e/add-bar-lists.spec.js

### Tests
- Unit: pickerAt and writePick cover an empty, a partly typed, and a complete due tag and the repeat from, until, and starting dates; the picker writes a tag that parses back, and Escape writes nothing.
- Integration: Playwright opens the picker by keyboard, chooses a date and time, adds, and checks the due time, the repeat dates, and the width and alignment at 390 and 1280 px.

Completion check: `npx vitest run` and the add-bar Playwright spec (tests/e2e/add-bar-lists.spec.js), in PowerShell
