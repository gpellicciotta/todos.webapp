## Walkthrough & Validation
Before implementation, `npx playwright test tests/e2e/gallery-app.spec.js -g 'status icons take the cancelled token independently' --workers=1` exited 1:
```text
    Expected: "rgb(1, 2, 3)"
    Received: "rgb(71, 85, 105)"
```

`node src/vendor/design/bin/check.mjs` exited 0:
```text
integrity: PASS
conformance: PASS
src/css/views.css: fixed or sticky position outside shell
src/css/views.css: fixed or sticky position outside shell
```

`npx vitest run` exited 0:
```text
 Test Files  87 passed (87)
      Tests  2386 passed (2386)
   Start at  23:58:24
   Duration  24.83s (tests 50%, environment 38%, import 8%, transform 2%, worker 1%, setup 1%)

    Isolate  87 workers spawned · ~922ms startup each (spawn + environment, per file)
             at least ~10.54s faster with isolate: false — reuses workers across files instead of one per file
```

`npx playwright test tests/e2e/gallery-app.spec.js tests/e2e/task-editor.spec.js -g 'status icons take|Cancel task cancels' --workers=2` exited 0:
```text
  ✓  1 [chromium] › tests\e2e\gallery-app.spec.js:140:3 › status icons take the cancelled token independently in the light theme (1.2s)
  ✓  2 [chromium] › tests\e2e\gallery-app.spec.js:140:3 › status icons take the cancelled token independently in the dark theme (1.2s)
  ✓  3 [chromium] › tests\e2e\gallery-app.spec.js:407:3 › status icons take the status colors, and To do and Cancelled keep the muted text color, in the light theme (1.3s)
  ✓  4 [chromium] › tests\e2e\gallery-app.spec.js:407:3 › status icons take the status colors, and To do and Cancelled keep the muted text color, in the dark theme (1.5s)
  ✓  5 [chromium] › tests\e2e\task-editor.spec.js:1106:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration (1.3s)

  5 passed (5.8s)
```

`npx playwright test tests/e2e/task-editor.spec.js -g 'shows how each day reached its total' --workers=2` exited 0:
```text
  ✓  2 [chromium] › tests\e2e\task-editor.spec.js:130:5 › History of a daily kcal task › shows how each day reached its total, with undone entries left out, at 1280 px (3.2s)
  ✓  1 [chromium] › tests\e2e\task-editor.spec.js:130:5 › History of a daily kcal task › shows how each day reached its total, with undone entries left out, at 390 px (3.2s)

  2 passed (4.6s)
```

`npm run check:sw` exited 0:
```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-03.20.
```

After merging main, `npm run check:sw` exited 0:
```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-03.21.
```

`npx vitest run` exited 1 after the merge:
```text
 FAIL  tests/unit/store-notes.test.js > schema upgrade > upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships
AssertionError: expected 8 to be 7 // Object.is equality

- Expected
+ Received

- 7
+ 8

 ❯ tests/unit/store-notes.test.js:205:26
    203|     });
    204|     try {
    205|       expect(DB_VERSION).toBe(7);
       |                          ^
    206|       expect(await upgraded.listLists()).toMatchObject([{ id: 'list-1'…
    207|       expect(await upgraded.listTasks()).toMatchObject([{ id: 'task-1'…

 Test Files  1 failed | 86 passed (87)
```

The targeted status browser checks passed after the merge: 5 tests in 10.9 seconds.

`npx eslint tests/e2e/gallery-app.spec.js tests/unit/design-system.test.js` exited 0 with no output.

Gallery captures used the previous committed CSS and gallery for before, and current files for after.
The capture run passed eight combinations, checked HTTP responses and console errors, and found no horizontal overflow.
[Before phone](before-390-light.png), [after phone](after-390-light.png), [before desktop](before-1440-dark.png), and [after desktop](after-1440-dark.png).

After review, `git ls-files .support-release | Measure-Object | Select-Object -ExpandProperty Count` exited 0:
```text
0
```

`git check-ignore -v .support-release/package.json` exited 0:
```text
.gitignore:27:/.support-release/	.support-release/package.json
```

`node src/vendor/design/bin/check.mjs` exited 0:
```text
integrity: PASS
conformance: PASS
src/css/views.css: fixed or sticky position outside shell
src/css/views.css: fixed or sticky position outside shell
```

`npm run check:sw` exited 0:
```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-03.20.
```
