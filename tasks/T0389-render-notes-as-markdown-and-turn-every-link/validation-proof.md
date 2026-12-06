## Walkthrough & Validation

### Summary of Changes
- Added `renderNote(text, doc)` to `src/js/ui/markdown.js` using `createElement` and `textContent` only, keeping `parseHelpDoc` unchanged.
- Rendered task notes through `renderNote` in `src/js/views/notes.js` and `src/js/views/task-history.js` while keeping plain-text textareas and source-text search.
- Styled `.note-markdown` in `src/css/views.css` with semantic tokens, `overflow-wrap: anywhere`, solid list markers, and visible link focus rings.
- Specified the Markdown subset and link rules in `docs/requirements.md` (`NOT-1`, `NOT-7`), `docs/specs/ui-design.md`, and `docs/design/ui-wireframes.html`.
- Bumped `VERSION` in `src/service-worker.js` to `2026-12-06.3`, updated `scripts/sw-precache-hashes.json`, and updated `CHANGELOG.md`.

### Red-Phase Proof (Before Implementation)
Command: `npx vitest run tests/unit/notes-markdown.test.js` (exit code 1)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0389-render-notes-as-markdown-and-turn-every-link

 ❯ tests/unit/notes-markdown.test.js (10 tests | 10 failed) 23ms
   ❯ renderNote (10)
     × renders paragraphs and keeps line breaks inside a paragraph 9ms
     × renders bold, italic, and inline code without formatting inside code 1ms
     × renders one-level bullet and numbered lists with inline formatting 1ms
     × renders headings # to ### as bold paragraph lines, never document headings 1ms
     × renders Markdown links for https, http, mailto, www, and app routes 2ms
     × turns bare https://, http://, and www. addresses into clickable links 1ms
     × leaves trailing punctuation outside bare links while keeping balanced parentheses 1ms
     × links bare URLs inside bold and italic text and ignores embedded tokens 1ms
     × renders unsafe HTML, disallowed schemes, and image syntax as plain text without extra elements 2ms
     × returns an empty array for empty or blank notes 1ms

 FAIL  tests/unit/notes-markdown.test.js > renderNote > renders paragraphs and keeps line breaks inside a paragraph
TypeError: renderNote is not a function
[... 102 lines omitted ...]
 Test Files  1 failed (1)
      Tests  10 failed (10)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT='53861'; npx.cmd playwright test tests/e2e/task-editor.spec.js -g "renders Markdown notes and clickable links"` (exit code 1)
```text
Running 2 tests using 2 workers

  x  1 [chromium] › tests\e2e\task-editor.spec.js:1234:3 › renders Markdown notes and clickable links in Notes and History without horizontal scroll at 1280 px (NOT-1, NOT-7) (7.9s)
  x  2 [chromium] › tests\e2e\task-editor.spec.js:1234:3 › renders Markdown notes and clickable links in Notes and History without horizontal scroll at 390 px (NOT-1, NOT-7) (8.0s)

  1) [chromium] › tests\e2e\task-editor.spec.js:1234:3 › renders Markdown notes and clickable links in Notes and History without horizontal scroll at 390 px (NOT-1, NOT-7)

    Error: expect(locator).toHaveText(expected) failed
    Locator: locator('[data-editor-slot] .editor-panel').locator('.note').first().locator('.note__text').locator('p strong').first()
    Expected: "Paint plan"
    Error: element(s) not found
[... 36 lines omitted ...]
  2 failed
```

### Green-Phase Proof (After Final Change)
Command: `npx.cmd vitest run tests/unit/markdown.test.js tests/unit/notes-markdown.test.js` (exit code 0)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0389-render-notes-as-markdown-and-turn-every-link


 Test Files  2 passed (2)
      Tests  31 passed (31)
   Start at  15:55:57
   Duration  1.12s (environment 89%, tests 5%, transform 2%, import 2%, setup 1%, worker 1%)
```

Command: `npm.cmd test` (exit code 0)
```text
> todos-webapp@1.2.0-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0389-render-notes-as-markdown-and-turn-every-link


 Test Files  88 passed (88)
      Tests  2454 passed (2454)
   Start at  15:56:08
   Duration  66.95s (environment 51%, tests 33%, import 11%, worker 3%, transform 2%, setup 1%)
```

Command: `npm.cmd run lint; npm.cmd run check:sw` (exit code 0)
```text
> todos-webapp@1.2.0-pre lint
> eslint .


> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-06.3.
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT='53863'; npx.cmd playwright test tests/e2e/task-editor.spec.js` (exit code 0)
```text
Running 36 tests using 4 workers
[... 30 lines omitted ...]
  ok 31 [chromium] › tests\e2e\task-editor.spec.js:1060:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20) (5.4s)
  ok 34 [chromium] › tests\e2e\task-editor.spec.js:1177:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (5.9s)
  ok 33 [chromium] › tests\e2e\task-editor.spec.js:1142:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over (6.5s)
  ok 35 [chromium] › tests\e2e\task-editor.spec.js:1234:3 › renders Markdown notes and clickable links in Notes and History without horizontal scroll at 390 px (NOT-1, NOT-7) (5.3s)
  ok 36 [chromium] › tests\e2e\task-editor.spec.js:1234:3 › renders Markdown notes and clickable links in Notes and History without horizontal scroll at 1280 px (NOT-1, NOT-7) (5.5s)

  36 passed (54.9s)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT='53862'; npx.cmd playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js` (exit code 0)
```text
Running 71 tests using 4 workers
[... 67 lines omitted ...]
  ok 52 [chromium] › tests\e2e\wireframes.spec.js:200:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (2.0s)
  ok 70 [chromium] › tests\e2e\wireframes.spec.js:336:1 › the inbox fills the main column as a view of its own, which the bell opens (4.4s)
  ok 71 [chromium] › tests\e2e\wireframes.spec.js:384:1 › the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several (5.4s)
  ok 69 [chromium] › tests\e2e\wireframes.spec.js:285:1 › the task editor header names the task beside Close in one line over its status, on every tab (7.3s)

  71 passed (1.2m)
```

### Visual Verification Screenshots
- Before 390 px light: [before-390-light.png](before-390-light.png)
- Before 390 px dark: [before-390-dark.png](before-390-dark.png)
- Before 1280 px light: [before-1280-light.png](before-1280-light.png)
- Before 1280 px dark: [before-1280-dark.png](before-1280-dark.png)
- After 390 px light: [after-390-light.png](after-390-light.png)
- After 390 px dark: [after-390-dark.png](after-390-dark.png)
- After 1280 px light: [after-1280-light.png](after-1280-light.png)
- After 1280 px dark: [after-1280-dark.png](after-1280-dark.png)
