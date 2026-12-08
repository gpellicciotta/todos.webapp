## Technical Specifications

Design: [Search and Add](../../../docs/specs/ui-design.md#search-and-add). Needs T0409.

- After `[due: ` the add field opens a small popup under it with a date input and a time input, placed by the existing option list rules.
- Choosing a value writes `yyyy-mm-dd` and `hh:mm` into the tag, closes the popup, and returns the focus to the field.
- Escape closes the popup without writing; the typed syntax stays the single source of the due time.
- The popup follows the design system tokens, a wireframe is added to docs/design/ui-wireframes.html, and geometry is asserted at 390 and 1280 px.
- Human review: this adds a new UI element.

### Declared Files
- src/js/views/add-bar.js
- src/js/views/due-picker.js
- src/css/app-components.css
- docs/design/ui-wireframes.html
- tests/unit/due-picker.test.js
- tests/e2e/add-bar-lists.spec.js

### Tests
- Unit: the picker writes a valid tag, parses back to the chosen time, and Escape writes nothing.
- Integration: Playwright opens the picker by keyboard, chooses a date and time, adds, and checks the due time and the geometry.

Completion check: `npx vitest run` and the add-bar Playwright spec (tests/e2e/add-bar-lists.spec.js), in PowerShell
