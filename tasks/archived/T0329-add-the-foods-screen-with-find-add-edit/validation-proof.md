## Walkthrough & Validation

Failing view test before implementation: `npx vitest run tests/unit/foods-view.test.js` (exit 1).

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0329-add-the-foods-screen-with-find-add-edit

 ❯ tests/unit/foods-view.test.js (0 test)

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/foods-view.test.js [ tests/unit/foods-view.test.js ]
Error: Cannot find module '../../src/js/views/foods.js' imported from C:/Dev-Projects/todos.webapp/.plan/work/T0329-add-the-foods-screen-with-find-add-edit/tests/unit/foods-view.test.js
 ❯ tests/unit/foods-view.test.js:3:1
      1| import { afterEach, describe, expect, it, vi } from 'vitest';
      2| import { createFood, listFoods } from '../../src/js/core/foods.js';
      3| import { mountFoodEditor, mountFoods } from '../../src/js/views/foods.…
       | ^
      4|
      5| afterEach(() => localStorage.clear());

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯

 Test Files  1 failed (1)
      Tests  no tests
   Start at  01:49:17
   Duration  350ms (setup 39%, transform 39%, worker 21%, environment 1%)
```

`npm test` (exit 0).

```text
> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0329-add-the-foods-screen-with-find-add-edit


 Test Files  79 passed (79)
      Tests  2233 passed (2233)
   Start at  01:55:07
   Duration  25.48s (tests 53%, environment 36%, import 7%, transform 2%, worker 1%, setup 1%)

    Isolate  79 workers spawned · ~999ms startup each (spawn + environment, per file)
             at least ~10.27s faster with isolate: false — reuses workers across files instead of one per file
```

`npm run lint` (exit 0).

```text
> todos-webapp@0.7.3-pre lint
> eslint .
```

`npx playwright test tests/e2e/foods.spec.js` (exit 0).

```text
[WebServer] (node:18852) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 1 test using 1 worker

(node:16816) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:16816) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [chromium] › tests\e2e\foods.spec.js:3:1 › manages foods from the user menu (2.3s)

  1 passed (5.6s)
```

`npm run check:sw` (exit 0).

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 170 precached files match VERSION 2026-12-01.11.
```

Browser checks returned HTTP 200 and found no console errors, failed requests, or horizontal overflow in light and dark themes at 390 and 1440 pixels.

- Before: [menu](before-menu.png).
- Light, phone: [menu](light-390-menu.png), [list](light-390-list.png), [empty](light-390-empty.png), [editor](light-390-editor.png).
- Light, desktop: [menu](light-1440-menu.png), [list](light-1440-list.png), [empty](light-1440-empty.png), [editor](light-1440-editor.png).
- Dark, phone: [menu](dark-390-menu.png), [list](dark-390-list.png), [empty](dark-390-empty.png), [editor](dark-390-editor.png).
- Dark, desktop: [menu](dark-1440-menu.png), [list](dark-1440-list.png), [empty](dark-1440-empty.png), [editor](dark-1440-editor.png).

## Review Rework Verification

`npx vitest run tests/unit/foods-view.test.js` (exit 1, before the focus fix).

```text
RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0329-add-the-foods-screen-with-find-add-edit

 ❯ tests/unit/foods-view.test.js (2 tests | 1 failed) 49ms
   ❯ foods screen (2)
     × validates fields and restores a deleted food 19ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/foods-view.test.js > foods screen > validates fields and restores a deleted food
AssertionError: expected <input …(3)></input> to be <input …(3)></input> // Object.is equality

- Expected
+ Received

  <input
    aria-invalid="true"
    class="field__control"
-   type="text"
+   type="number"
  />

 ❯ tests/unit/foods-view.test.js:39:36
     37|     expect(body.textContent).toContain('already exists');
     38|     expect(body.textContent).toContain('Calories must be');
     39|     expect(document.activeElement).toBe(inputs[0]);
       |                                    ^
     40|     body.querySelector('[data-remove-unit]').click();
     41|     expect(body.querySelectorAll('[data-remove-unit]')).toHaveLength(1…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 1 passed (2)
   Start at  02:02:07
   Duration  1.00s (environment 82%, transform 7%, tests 6%, import 3%, setup 1%, worker 1%)
```

`npm test` (exit 1, run concurrently with browser tests).

```text
> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0329-add-the-foods-screen-with-find-add-edit

 ❯ tests/unit/query.test.js (67 tests | 1 failed) 644ms
   ❯ performance (1)
     × filters and sorts 5000 tasks in under 50 ms 217ms
 ❯ tests/unit/stage-site.test.js (11 tests | 3 failed) 67071ms
   ❯ stageSite (4)
     × copies src/ and each help file to its served path 5779ms
     × accepts an existing empty output folder 7055ms
   ❯ stage-site command line (5)
     × stages the real repository and exits 0 46682ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/query.test.js > performance > filters and sorts 5000 tasks in under 50 ms
AssertionError: took 57.3 ms: expected 57.32320000000027 to be less than 50
 ❯ tests/unit/query.test.js:464:54
    462|
    463|     expect(result.length).toBeGreaterThan(0);
    464|     expect(elapsed, `took ${elapsed.toFixed(1)} ms`).toBeLessThan(50);
       |                                                      ^
    465|     console.log(`filter+sort of 5000 tasks: ${elapsed.toFixed(1)} ms, …
    466|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯

 FAIL  tests/unit/stage-site.test.js > stageSite > copies src/ and each help file to its served path
Error: Test timed out in 5000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
 ❯ tests/unit/stage-site.test.js:57:3
     55|
     56| describe('stageSite', () => {
     57|   it('copies src/ and each help file to its served path', async () => {
       |   ^
     58|     const out = join(work, 'out');
     59|     await stageSite({ repoRoot: repo, outDir: out });
```

```text
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯

 FAIL  tests/unit/stage-site.test.js > stageSite > copies src/ and each help file to its served path
Error: ENOTEMPTY: directory not empty, rmdir 'C:\Users\giova\AppData\Local\Temp\stage-site-k3XaW2\out\help\img'
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯

 FAIL  tests/unit/stage-site.test.js > stageSite > accepts an existing empty output folder
Error: Test timed out in 5000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
 ❯ tests/unit/stage-site.test.js:66:3
     64|   });
     65|
     66|   it('accepts an existing empty output folder', async () => {
       |   ^
     67|     const out = join(work, 'empty');
     68|     await mkdir(out);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯

 FAIL  tests/unit/stage-site.test.js > stage-site command line > stages the real repository and exits 0
Error: Test timed out in 30000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
 ❯ tests/unit/stage-site.test.js:106:3
    104|   });
    105|
    106|   it('stages the real repository and exits 0', async () => {
       |   ^
    107|     const out = join(work, 'real');
    108|     const result = run(out);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯


 Test Files  2 failed | 77 passed (79)
      Tests  4 failed | 2229 passed (2233)
   Start at  02:02:37
   Duration  76.39s (tests 50%, environment 39%, import 7%, transform 2%, worker 1%, setup 1%)

    Isolate  79 workers spawned · ~3.56s startup each (spawn + environment, per file)
```

```text
at least ~36.60s faster with isolate: false — reuses workers across files instead of one per file
```

`npm test` (exit 0, rerun after browser tests).

```text
> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0329-add-the-foods-screen-with-find-add-edit


 Test Files  79 passed (79)
      Tests  2233 passed (2233)
   Start at  02:04:02
   Duration  21.28s (tests 52%, environment 36%, import 8%, transform 2%, worker 1%, setup 1%)

    Isolate  79 workers spawned · ~830ms startup each (spawn + environment, per file)
             at least ~8.54s faster with isolate: false — reuses workers across files instead of one per file
```

`npm run lint` (exit 0).

```text
> todos-webapp@0.7.3-pre lint
> eslint .
```

`npm run check:sw` (exit 0).

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 170 precached files match VERSION 2026-12-01.12.
```

`$env:E2E_PORT='8791'; npx playwright test tests/e2e/foods.spec.js tests/e2e/shell.spec.js tests/e2e/help.spec.js tests/e2e/behaviors.spec.js tests/e2e/gallery-chrome.spec.js` (exit 0).

```text
[... 63 lines omitted ...]
  ✓  44 [chromium] › tests\e2e\shell.spec.js:192:1 › the separators stay hidden in the compact layout (2.5s)
  ✓  43 [chromium] › tests\e2e\shell.spec.js:149:1 › the editor limits follow the rail and hidden sidebar, and reopening restores the stored widths (4.2s)
  ✓  45 [chromium] › tests\e2e\shell.spec.js:201:1 › the nav toggle cycles the wide sidebar through open, a rail of list monograms, and hidden, and the state survives a reload (3.4s)
  ✓  46 [chromium] › tests\e2e\shell.spec.js:262:1 › a rail entry shows one label tooltip on hover and on focus, without a native title (3.3s)
  ✓  47 [chromium] › tests\e2e\shell.spec.js:288:1 › an icon button shows its name in a label tooltip on hover and on focus, without a native title (3.1s)
  ✓  48 [chromium] › tests\e2e\shell.spec.js:315:1 › a task status button keeps its native hint title and shows no label tooltip (2.9s)
  ✓  50 [chromium] › tests\e2e\shell.spec.js:419:3 › the compact layout shows at 390 px (2.3s)
  ✓  51 [chromium] › tests\e2e\shell.spec.js:419:3 › the compact layout shows at 1023 px (2.4s)
  ✓  53 [chromium] › tests\e2e\shell.spec.js:419:3 › the wide layout shows at 1440 px (2.1s)
  ✓  52 [chromium] › tests\e2e\shell.spec.js:419:3 › the wide layout shows at 1024 px (3.9s)
  ✓  54 [chromium] › tests\e2e\shell.spec.js:444:1 › navigation marks the current route, and back and forward move between routes (2.2s)
  ✓  49 [chromium] › tests\e2e\shell.spec.js:353:1 › with 150 lists only the list region scrolls, and the current list scrolls into view once (LST-14) (7.9s)
  ✓  56 [chromium] › tests\e2e\shell.spec.js:474:3 › the wide user button names Local User and opens Recycle bin and Settings (2.7s)
  ✓  57 [chromium] › tests\e2e\shell.spec.js:513:1 › the bottom bar spreads its two destinations over the full width (2.3s)
  ✓  59 [chromium] › tests\e2e\shell.spec.js:528:3 › the desktop panel stays aligned with the button for a long name (1.2s)
  ✓  60 [chromium] › tests\e2e\shell.spec.js:547:1 › a connected account shows its initials and name, and Connected in the panel (1.5s)
  ✓  61 [chromium] › tests\e2e\shell.spec.js:571:1 › an expired session shows a banner with Sign in that opens Settings at the Connection section (1.7s)
  ✓  62 [chromium] › tests\e2e\shell.spec.js:588:1 › every route renders its title and its view, and the sidebar follows the lists (2.1s)
  ✓  55 [chromium] › tests\e2e\shell.spec.js:474:3 › the compact user button names Local User and opens Recycle bin and Settings (6.9s)
  ✓  58 [chromium] › tests\e2e\shell.spec.js:528:3 › the narrow panel stays aligned with the button for a long name (4.0s)
  ✓  64 [chromium] › tests\e2e\shell.spec.js:650:1 › the n and / shortcuts focus the add bar and search once a view has them (1.6s)
  ✓  65 [chromium] › tests\e2e\shell.spec.js:671:1 › Escape closes an open editor route (1.9s)
  ✓  66 [chromium] › tests\e2e\shell.spec.js:678:1 › the theme follows the system by default and a stored preference pins it (3.1s)
  ✓  68 [chromium] › tests\e2e\shell.spec.js:718:1 › a start-up failure shows an error banner instead of a broken page (1.6s)
  ✓  63 [chromium] › tests\e2e\shell.spec.js:635:1 › an unknown route or list opens All tasks with a toast naming it (4.5s)
  ✓  67 [chromium] › tests\e2e\shell.spec.js:694:1 › a newer app version in another tab shows a lasting banner with Reload (2.3s)
  ✓  69 [chromium] › tests\e2e\shell.spec.js:735:3 › the compact layout places the add bar, editor, and floating button in shell areas (1.6s)
  ✓  70 [chromium] › tests\e2e\shell.spec.js:735:3 › the wide layout places the add bar, editor, and floating button in shell areas (1.8s)

  70 passed (1.2m)
```


