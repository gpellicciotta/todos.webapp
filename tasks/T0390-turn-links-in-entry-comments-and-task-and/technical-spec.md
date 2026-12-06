## Technical Specifications

### Links
- Use T0389's rules: bare `https://`, `http://`, and `www.` addresses and `mailto:` become links; trailing punctuation stays outside.
- Markdown link syntax is not special here; `[label](url)` shows as written, with its address linked.
- Other schemes stay text; app routes open in the same tab; other links open in a new tab with `rel="noopener noreferrer"`.
- Long addresses wrap anywhere, or end in an ellipsis where the surface already truncates to one line.
- Build nodes with `createElement` and `textContent` only; add a plain-text renderer beside T0389's note renderer,
  such as `renderLinks(text, doc)`.

### Surfaces
- Entry comments everywhere `recordItem` in `src/js/views/records.js` shows them: Status entries, quick entry entries, and History.
- Task descriptions in task rows and the task editor header.
- List descriptions in the list view and the Lists overview rows.
- Edit fields, toasts, tooltips, and search stay plain text.

### Rows
- A task row and a list row open on a click through an `<a>`; an `<a>` must not nest inside another.
- **[Decided]** Move the description out of the open link and keep the whole row clickable with a stretched link:
  the open link's `::after` covers the row, and description links sit above it with `position: relative`.
- A click or Enter on a description link opens the link only; anywhere else in the row opens the editor, as today.
- Keep the row's accessible name, focus order, keyboard keys (`x`, `e`, arrows), drag handles, and selection behavior.
- Inline links in text are exempt from the 44 px target size; they keep a visible focus ring.

### Editor Header
- The header keeps its one-line ellipsis (`TSK-23`); a link in it is clickable and keeps the ellipsis.

### Documents to Update
- docs/requirements.md: `TSK-1` or `TSK-19` (links in descriptions), `TSK-21` (links in comments), and the list description requirement.
- docs/specs/ui-design.md: Task Row, the task editor header, Status entries, History, Lists, and the list view.
- docs/design/ui-wireframes.html: one task row, one comment, and one list description with a link.

### Declared Files
- src/js/ui/markdown.js
- src/js/views/records.js
- src/js/views/task-list.js
- src/js/views/task-editor.js
- src/js/views/lists.js
- src/js/views/list.js
- src/css/app-components.css
- tests/unit/notes-markdown.test.js
- tests/e2e/task-editor.spec.js
- docs/specs/ui-design.md
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

- tests/e2e/all-tasks.spec.js
- tests/e2e/lists.spec.js
- docs/requirements.md
- docs/design/ui-wireframes.html

### Tests
- Unit: plain text with a bare link, a `www.` link, trailing punctuation, and a `javascript:` address renders the right nodes.
- Unit: `<script>` and `[label](url)` text stays literal, with only the address linked.
- Integration: a task row's description link opens the link in a new tab and does not open the editor;
  a click on the row text elsewhere still opens the editor; `x` on the focused row still acts.
- Integration: an entry comment link and a list description link work at 390 and 1280 px without horizontal scroll.
- Integration: geometry.js shows the row layout unchanged: top alignment and the meta line position at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/notes-markdown.test.js` and `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/all-tasks.spec.js tests/e2e/lists.spec.js` pass.
