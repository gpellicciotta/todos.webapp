## Technical Specifications

### Markdown Subset
- Paragraphs, kept line breaks inside a paragraph, `-` or `*` bullet lists, `1.` numbered lists, one level each.
- `**bold**`, `*italic*`, inline `code`, and `[label](url)` links.
- Headings `#` to `###` render as bold paragraph lines, not as document headings, so a note never adds to the page outline.
- Images show as their text and never load a file, since notes come from other users too.
- Raw HTML and anything unsupported show as plain text.
- A note's 2,000-character limit (`NOT-1`) counts the Markdown source, as stored.

### Links
- Bare `https://…` and `http://…` addresses become links; so does `www.…`, linked as `https://www.…`.
- A link ends before trailing punctuation such as `.`, `,`, `)`, or `!`, unless the address opened the parenthesis.
- Only `https:`, `http:`, and `mailto:` targets become links; `javascript:` and other schemes stay text.
- An app route, `#/…` or under the app's public address, opens in the same tab, as in the help docs.
- Other links open in a new tab with `rel="noopener noreferrer"`.
- A long address wraps anywhere inside the note (`overflow-wrap: anywhere`), so it never scrolls the page sideways.
- Links in note text use the app's link style and a visible focus ring; they are reachable by Tab.

### Where Notes Render
- The Notes tab thread and the Notes group of each History occurrence render the Markdown.
- The add and edit fields stay a plain-text `textarea` holding the Markdown source.
- Searching notes ("Add or search notes", `TV-6`) still matches the source text.
- Clicking a link in a note follows the link and does not start editing the note.

### Renderer
- Add an exported note renderer to `src/js/ui/markdown.js`, such as `renderNote(text, doc)`, reusing its inline and block code.
- Keep `parseHelpDoc` unchanged in behavior; the help doc tests must still pass.
- Build nodes with `createElement` and `textContent` only.

### Documents to Update
- docs/requirements.md: `NOT-1` (Markdown source, rendered on display) and a new requirement for links in notes.
- docs/specs/ui-design.md: Notes Tab and History Tab.
- docs/design/ui-wireframes.html: the Notes screen shows a note with bold text, a list, a Markdown link, and a bare link.

### Declared Files
- src/js/ui/markdown.js
- src/js/views/notes.js
- src/js/views/task-history.js
- src/css/views.css
- tests/unit/markdown.test.js
- tests/unit/notes-markdown.test.js
- tests/e2e/task-editor.spec.js
- docs/requirements.md
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `notes-markdown.test.js` renders bold, italic, code, lists, line breaks, and headings as bold lines.
- Unit: it links Markdown links, bare `https://` and `www.` addresses, and leaves trailing punctuation outside the link.
- Unit: `<script>`, `<img onerror>`, `javascript:` links, and image syntax render as text and add no element of their own.
- Unit: `markdown.test.js` still passes for the help docs.
- Integration: `task-editor.spec.js` adds a Markdown note with a bare link, sees it rendered with a working link,
  edits it to see the source, and checks no horizontal scroll at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/markdown.test.js tests/unit/notes-markdown.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
