## Technical Specifications
Source of the design: [ui-design.md](../../../../docs/specs/ui-design.md) "View Options" and "Finished today only" (`TV-14`), added by T0300.
Lost when `b952b9a0` replaced the SVG wireframes with ui-wireframes.html, which never drew the Status choices.
The app and gallery never implemented it; T0217 added the checkbox as a plain fifth choice.

Layout:
- The Status choices keep their order: To do, In progress, Completed, Failed, Cancelled.
- A curly brace spans the last three; its tip points right.
- "Finished today only" sits right of the tip, its checkbox middle level with the tip.
- Show upcoming and Show ended follow below, unchanged.
- Tooltips and focus rings stay visible; the checkbox keeps `data-toggle="finishedToday"`.

### Declared Files
- src/js/views/view-controls.js
- src/css/views.css
- docs/design/ui-wireframes.html
- src/demo/visual-style-gallery.html
- tests/unit/view-controls.test.js
- tests/e2e/all-tasks.spec.js
- tests/e2e/wireframes.spec.js

### Tests
- Unit: the Status row renders the brace after To do and In progress, around the three finished choices, with the checkbox beside it.
- Integration: at 390 and 1280 px, geometry.js asserts the checkbox middle matches the brace tip, aligned tops, and icon edges.

Completion check: npx vitest run tests/unit/view-controls.test.js && npx playwright test tests/e2e/all-tasks.spec.js tests/e2e/wireframes.spec.js
