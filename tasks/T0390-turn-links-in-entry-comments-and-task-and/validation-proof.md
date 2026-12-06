## Walkthrough & Validation

### Summary of Key Changes
- Added `renderLinks(text, doc)` in `src/js/ui/markdown.js` to render plain text with clickable bare `https://`, `http://`, `www.`, and `mailto:` links using DOM nodes only (`createElement` and `textContent`), keeping all Markdown and raw HTML literal.
- Rendered clickable plain-text links in entry comments (`src/js/views/records.js`), task rows (`src/js/views/task-list.js`), the task editor header (`src/js/views/task-editor.js`), list descriptions (`src/js/views/list.js`), and Lists overview rows (`src/js/views/lists.js`).
- Restructured task rows (`.task-row__body` with stretched `.task-row__open` using `aria-labelledby`) and list rows (`.list-item__body` with CSS subgrid and stretched `.list-row::after`) so no `<a>` nests inside another while keeping row clicks, keyboard shortcuts, focus rings, and layout unchanged.
- Updated `docs/requirements.md`, `docs/specs/ui-design.md`, `docs/design/ui-wireframes.html`, `CHANGELOG.md`, `src/service-worker.js`, and `scripts/sw-precache-hashes.json`.

### Red-Phase Proof

Command: `npx.cmd vitest run tests/unit/notes-markdown.test.js` (exit code 1)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0390-turn-links-in-entry-comments-and-task-and

 ❯ tests/unit/notes-markdown.test.js (15 tests | 5 failed) 29ms
   ❯ renderLinks (5)
     × turns bare https, http, www, mailto, and app-route addresses into clickable links 6ms
     × leaves trailing punctuation outside bare links while keeping balanced parentheses 1ms
     × keeps Markdown syntax and line breaks literal, linking only bare addresses inside [label](url) 0ms
     × keeps unsafe HTML, disallowed schemes, and embedded tokens as literal plain text 0ms
     × returns an empty array for empty, null, or undefined input 0ms

 FAIL  tests/unit/notes-markdown.test.js > renderLinks > turns bare https, http, www, mailto, and app-route addresses into clickable links
TypeError: renderLinks is not a function
[... 42 lines omitted ...]
 Test Files  1 failed (1)
      Tests  5 failed | 10 passed (15)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT=18790; npx.cmd playwright test tests/e2e/all-tasks.spec.js tests/e2e/task-editor.spec.js tests/e2e/lists.spec.js -g "task row description links|clickable plain-text links in entry comments|list description links work"` (exit code 1)
```text
Running 6 tests using 4 workers

  x  2 [chromium] › tests\e2e\lists.spec.js:380:3 › list description links work on Lists overview and List view without nesting anchors at 1280 px (LST-2, NOT-7) (6.6s)
  x  1 [chromium] › tests\e2e\lists.spec.js:380:3 › list description links work on Lists overview and List view without nesting anchors at 390 px (LST-2, NOT-7) (7.2s)
  x  4 [chromium] › tests\e2e\all-tasks.spec.js:1198:3 › task row description links open without opening the editor and keep row layout and shortcuts at 390 px (TSK-19, NOT-7) (7.3s)
  x  3 [chromium] › tests\e2e\all-tasks.spec.js:1198:3 › task row description links open without opening the editor and keep row layout and shortcuts at 1280 px (TSK-19, NOT-7) (8.2s)
  x  5 [chromium] › tests\e2e\task-editor.spec.js:1331:3 › renders clickable plain-text links in entry comments and the task editor header at 390 px (TSK-19, TSK-21, TSK-23) (6.3s)
  x  6 [chromium] › tests\e2e\task-editor.spec.js:1331:3 › renders clickable plain-text links in entry comments and the task editor header at 1280 px (TSK-19, TSK-21, TSK-23) (6.1s)
[... 140 lines omitted ...]
  6 failed
```

### Final Green Verification

Command: `npx.cmd vitest run tests/unit/notes-markdown.test.js` (exit code 0)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0390-turn-links-in-entry-comments-and-task-and


 Test Files  1 passed (1)
      Tests  15 passed (15)
   Start at  16:47:02
   Duration  1.09s (environment 90%, transform 3%, tests 3%, import 2%, setup 1%, worker 1%)
```

Command: `npx.cmd vitest run` (exit code 0)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0390-turn-links-in-entry-comments-and-task-and


 Test Files  88 passed (88)
      Tests  2461 passed (2461)
   Start at  16:36:59
   Duration  28.73s (tests 49%, environment 39%, import 8%, transform 2%, worker 1%, setup 1%)
```

Command: `npm.cmd run check:sw` and `npm.cmd run lint` (exit code 0)
```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-06.4.

> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT=18797; npx.cmd playwright test tests/e2e/task-editor.spec.js tests/e2e/all-tasks.spec.js tests/e2e/lists.spec.js tests/e2e/list.spec.js tests/e2e/editor-spacing.spec.js tests/e2e/focus.spec.js` (exit code 0)
```text
Running 130 tests using 4 workers
[... 124 lines omitted ...]
  ok 126 [chromium] › tests\e2e\task-editor.spec.js:1177:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (5.8s)
  ok 127 [chromium] › tests\e2e\task-editor.spec.js:1234:3 › renders Markdown notes and clickable links in Notes and History without horizontal scroll at 390 px (NOT-1, NOT-7) (4.9s)
  ok 128 [chromium] › tests\e2e\task-editor.spec.js:1234:3 › renders Markdown notes and clickable links in Notes and History without horizontal scroll at 1280 px (NOT-1, NOT-7) (4.8s)
  ok 130 [chromium] › tests\e2e\task-editor.spec.js:1331:3 › renders clickable plain-text links in entry comments and the task editor header at 1280 px (TSK-19, TSK-21, TSK-23) (2.6s)
  ok 129 [chromium] › tests\e2e\task-editor.spec.js:1331:3 › renders clickable plain-text links in entry comments and the task editor header at 390 px (TSK-19, TSK-21, TSK-23) (3.3s)

  130 passed (2.3m)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT=18798; npx.cmd playwright test tests/e2e/wireframes.spec.js -g "all-tasks|lists |task-editor|list draws"` (exit code 0)
```text
Running 10 tests using 4 workers

  ok  1 [chromium] › tests\e2e\wireframes.spec.js:425:3 › list draws every state on a phone and a desktop, in light and dark (3.7s)
  ok  4 [chromium] › tests\e2e\wireframes.spec.js:425:3 › all-tasks draws every state on a phone and a desktop, in light and dark (3.9s)
  ok  2 [chromium] › tests\e2e\wireframes.spec.js:273:1 › Lists wireframes show a search and add bar with Add and Sort on the field line (5.1s)
  ok  5 [chromium] › tests\e2e\wireframes.spec.js:425:3 › lists draws every state on a phone and a desktop, in light and dark (3.0s)
  ok  3 [chromium] › tests\e2e\wireframes.spec.js:237:1 › Lists Sort wireframe opens the menu and previews each order (7.0s)
  ok  7 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (2.2s)
  ok  8 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.6s)
  ok  6 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor draws every state on a phone and a desktop, in light and dark (4.6s)
  ok 10 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor-header draws every state on a phone and a desktop, in light and dark (2.2s)
  ok  9 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (3.5s)

  10 passed (13.2s)
```

### Visual Verification Screenshots
- Desktop light (1280 px): [before-editor-1280-light.png](before-editor-1280-light.png) -> [after-editor-1280-light.png](after-editor-1280-light.png), [before-list-1280-light.png](before-list-1280-light.png) -> [after-list-1280-light.png](after-list-1280-light.png), [before-lists-1280-light.png](before-lists-1280-light.png) -> [after-lists-1280-light.png](after-lists-1280-light.png)
- Desktop dark (1280 px): [before-editor-1280-dark.png](before-editor-1280-dark.png) -> [after-editor-1280-dark.png](after-editor-1280-dark.png), [before-list-1280-dark.png](before-list-1280-dark.png) -> [after-list-1280-dark.png](after-list-1280-dark.png), [before-lists-1280-dark.png](before-lists-1280-dark.png) -> [after-lists-1280-dark.png](after-lists-1280-dark.png)
- Phone light (390 px): [before-tasks-390-light.png](before-tasks-390-light.png) -> [after-tasks-390-light.png](after-tasks-390-light.png), [before-editor-390-light.png](before-editor-390-light.png) -> [after-editor-390-light.png](after-editor-390-light.png), [before-list-390-light.png](before-list-390-light.png) -> [after-list-390-light.png](after-list-390-light.png), [before-lists-390-light.png](before-lists-390-light.png) -> [after-lists-390-light.png](after-lists-390-light.png)
- Phone dark (390 px): [before-tasks-390-dark.png](before-tasks-390-dark.png) -> [after-tasks-390-dark.png](after-tasks-390-dark.png), [before-editor-390-dark.png](before-editor-390-dark.png) -> [after-editor-390-dark.png](after-editor-390-dark.png), [before-list-390-dark.png](before-list-390-dark.png) -> [after-list-390-dark.png](after-list-390-dark.png), [before-lists-390-dark.png](before-lists-390-dark.png) -> [after-lists-390-dark.png](after-lists-390-dark.png)

### Review Round 1 Rework Verification

#### Rework Summary
- Switched clipped task row descriptions (`.task-row__description`), task editor headings (`.task-editor__header .task-editor__heading-text`), and Lists overview descriptions (`.list-item__body > .list-row__description`) in `src/css/app-components.css` from `overflow: hidden` to `overflow: clip` so clipped text never becomes a scroll container.
- Revealed full text while keyboard focus is on a link inside those containers (`:has(:focus-visible)`), then restored truncation when focus leaves while keeping pointer clicks free of mousedown layout shifts.
- Added six Playwright tests at 390 and 1280 px in `tests/e2e/all-tasks.spec.js`, `tests/e2e/task-editor.spec.js`, and `tests/e2e/lists.spec.js` that Tab through four links in a long truncated description, asserting each focused link is visible with zero scroll offset and that truncation restores unscrolled after focus leaves.
- Updated `docs/specs/ui-design.md`, bumped `src/service-worker.js` `VERSION` to `2026-12-06.6`, and refreshed `scripts/sw-precache-hashes.json`.

#### Red-Phase Proof (Rework)
Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT=18802; npx.cmd playwright test tests/e2e/all-tasks.spec.js tests/e2e/task-editor.spec.js tests/e2e/lists.spec.js -g "tabbing through four links"` (exit code 1)
```text
Running 6 tests using 4 workers
  x  [chromium] › tests\e2e\all-tasks.spec.js:1278:3 › tabbing through four links in a clamped task row reveals each focused link and leaves text unscrolled at 390 px
     Error: link 2 scrollTop — Expected: 0, Received: 50
  x  [chromium] › tests\e2e\all-tasks.spec.js:1278:3 › tabbing through four links in a clamped task row reveals each focused link and leaves text unscrolled at 1280 px
     Error: link 3 scrollTop — Expected: 0, Received: 30
  x  [chromium] › tests\e2e\task-editor.spec.js:1419:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 390 px
     Error: header link 1 visible in heading — Expected: true, Received: false
  x  [chromium] › tests\e2e\task-editor.spec.js:1419:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 1280 px
     Error: header link 1 visible in heading — Expected: true, Received: false
  x  [chromium] › tests\e2e\lists.spec.js:448:3 › tabbing through four links in a truncated Lists overview description reveals each link and stays unscrolled at 390 px
     Error: list row link 1 visible in description — Expected: true, Received: false
  x  [chromium] › tests\e2e\lists.spec.js:448:3 › tabbing through four links in a truncated Lists overview description reveals each link and stays unscrolled at 1280 px
     Error: list row link 1 visible in description — Expected: true, Received: false
  6 failed
```

#### Final Green Verification (Rework)
Command: `npx.cmd vitest run` (exit code 0)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0390-turn-links-in-entry-comments-and-task-and


 Test Files  88 passed (88)
      Tests  2467 passed (2467)
   Start at  19:52:26
   Duration  56.95s (environment 50%, tests 36%, import 10%, worker 2%, transform 2%, setup 1%)
```

Command: `npx.cmd vitest run tests/unit/notes-markdown.test.js; npm.cmd run lint; npm.cmd run check:sw` (exit code 0)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0390-turn-links-in-entry-comments-and-task-and

 Test Files  1 passed (1)
      Tests  15 passed (15)
   Duration  898ms

> todos-webapp@1.2.0-pre lint
> eslint .

> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-06.6.
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT=18806; npx.cmd playwright test tests/e2e/task-editor.spec.js tests/e2e/all-tasks.spec.js tests/e2e/lists.spec.js tests/e2e/list.spec.js tests/e2e/focus.spec.js tests/e2e/gallery-app.spec.js` (exit code 0)
```text
Running 158 tests using 4 workers
[... 152 lines omitted ...]
  ok 155 [chromium] › tests\e2e\task-editor.spec.js:1331:3 › renders clickable plain-text links in entry comments and the task editor header at 390 px (TSK-19, TSK-21, TSK-23) (3.2s)
  ok 152 [chromium] › tests\e2e\task-editor.spec.js:1177:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (5.1s)
  ok 154 [chromium] › tests\e2e\task-editor.spec.js:1234:3 › renders Markdown notes and clickable links in Notes and History without horizontal scroll at 1280 px (NOT-1, NOT-7) (4.3s)
  ok 156 [chromium] › tests\e2e\task-editor.spec.js:1419:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 390 px (1.8s)
  ok 153 [chromium] › tests\e2e\task-editor.spec.js:1234:3 › renders Markdown notes and clickable links in Notes and History without horizontal scroll at 390 px (NOT-1, NOT-7) (6.6s)
  ok 158 [chromium] › tests\e2e\task-editor.spec.js:1419:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 1280 px (1.8s)
  ok 157 [chromium] › tests\e2e\task-editor.spec.js:1331:3 › renders clickable plain-text links in entry comments and the task editor header at 1280 px (TSK-19, TSK-21, TSK-23) (2.6s)

  158 passed (2.4m)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT=18807; npx.cmd playwright test tests/e2e/editor-spacing.spec.js tests/e2e/wireframes.spec.js -g "editor|all-tasks|lists |task-editor|list draws"` (exit code 0)
```text
Running 17 tests using 4 workers
[... 11 lines omitted ...]
  ok 13 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.6s)
  ok 11 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor draws every state on a phone and a desktop, in light and dark (4.3s)
  ok 15 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor-header draws every state on a phone and a desktop, in light and dark (2.5s)
  ok 16 [chromium] › tests\e2e\wireframes.spec.js:425:3 › list-editor draws every state on a phone and a desktop, in light and dark (2.5s)
  ok 14 [chromium] › tests\e2e\wireframes.spec.js:425:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (3.5s)
  ok 17 [chromium] › tests\e2e\wireframes.spec.js:511:1 › the task editor header names the task beside Close in one line over its status, on every tab (6.2s)

  17 passed (20.2s)
```
