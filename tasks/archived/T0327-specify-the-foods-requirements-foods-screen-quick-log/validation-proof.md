## Walkthrough & Validation

`python scripts/devops.py check` — exit 0. The wireframe correction was made during the run, before its browser tests.
```text
[... earlier output omitted ...]
  343 passed (4.4m)
Command: C:\Users\giova\AppData\Local\Programs\Python\Python315\python.exe -m ruff check scripts tests
Process ID: 16532
All checks passed!
Command: C:\Users\giova\AppData\Local\Programs\Python\Python315\python.exe -m ruff format --check scripts tests
Process ID: 24388
2 files already formatted
Command: C:\Users\giova\AppData\Local\Programs\Python\Python315\python.exe -m pytest -q tests
Process ID: 27276
........................................................................ [ 80%]
.................                                                        [100%]
89 passed in 107.18s (0:01:47)
```

`npm test -- tests/unit/wireframes.test.js` — exit 0, after the wireframe correction.
```text
> todos-webapp@0.7.3-pre test
> vitest run tests/unit/wireframes.test.js


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0327-specify-the-foods-requirements-foods-screen-quick-log


 Test Files  1 passed (1)
      Tests  7 passed (7)
   Start at  01:19:50
   Duration  289ms (tests 45%, transform 19%, import 15%, setup 12%, worker 8%)
```

`python scripts/devops.py check` — exit 1, after rebasing onto the manifest fix.
```text
[... earlier output omitted ...]
  1) [chromium] › tests\e2e\all-tasks.spec.js:284:3 › a row shows a description of at most 2 lines and a meta line with orange overdue text at 360 px (OVD-2)
    Error: expect(received).toBeGreaterThan(expected)
    Expected: > 223.625
    Received:   72
      344 |     expect(long.dueWeight).toBe('400');
      345 |     expect(Math.abs(long.lists.right - long.meta.right)).toBeLessThanOrEqual(1);
    > 346 |     expect(long.lists.left).toBeGreaterThan(long.due.right);
          |                             ^
      347 |     if (width < 768) {
      348 |       expect(long.listGround).toBe('rgba(0, 0, 0, 0)');
      349 |     }
[... trace details omitted ...]
  2) [chromium] › tests\e2e\focus.spec.js:118:1 › the separators draw only their focus line, between the top bar and the action bar
    Error: Resize lists sidebar
    expect(received).toBeLessThanOrEqual(expected)
    Expected: <= 822
    Received:    900
      137 |     const box = await separator.boundingBox();
      138 |     expect(box.y, name).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
    > 139 |     expect(box.y + box.height, name).toBeLessThanOrEqual(action.y + 1);
          |                                      ^
      140 |     await page.keyboard.press('Shift');
      141 |     await separator.focus();
      142 |     expect(await separator.evaluate((element) => getComputedStyle(element).boxShadow), name).toBe('none');
[... trace details omitted ...]
  2 failed
    [chromium] › tests\e2e\all-tasks.spec.js:284:3 › a row shows a description of at most 2 lines and a meta line with orange overdue text at 360 px (OVD-2)
    [chromium] › tests\e2e\focus.spec.js:118:1 › the separators draw only their focus line, between the top bar and the action bar
  340 passed (4.8m)
**[ERROR]** Finished devops check in 320.3s with status: failed
```

The quick log previews show the [before](quick-log-before.png) and [after](quick-log-after.png) states.
The before image was reconstructed from main, since it was not captured before the change.
The Foods editor preview was inspected in [foods-after.png](foods-after.png).

`python scripts/devops.py check` — exit 1.
```text
Command: "C:\Program Files\nodejs\node.EXE" scripts/check-sw-version.mjs
Process ID: 26476
ERROR: precached files changed but VERSION is still 2026-11-30.1:
  css/app-chrome.css
  css/views.css
  js/views/list-editor.js
  js/views/sharing.js
Bump VERSION in service-worker.js, then run: node scripts/check-sw-version.mjs --update
**[ERROR]** Finished devops check in 0.2s with status: failed
```

`lint-markdown check docs/specs/foods-format.md docs/specs/ui-design.md` — exit 0.
```text
All 2 markdown files passed linting.
```

`npm test -- tests/unit/wireframes.test.js` — exit 0.
```text
> todos-webapp@0.7.3-pre test
> vitest run tests/unit/wireframes.test.js


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0327-specify-the-foods-requirements-foods-screen-quick-log


 Test Files  1 passed (1)
      Tests  7 passed (7)
   Start at  22:26:02
   Duration  277ms (tests 40%, transform 31%, import 13%, setup 11%, worker 6%)
```

`npm run test:e2e -- tests/e2e/wireframes.spec.js` — exit 0.
```text
[... 43 lines omitted ...]
  25 passed (16.6s)
```
