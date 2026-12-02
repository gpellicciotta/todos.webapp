## Walkthrough & Validation

Visual captures: [before 390 light](before-390-light.png), [after 390 light](after-390-light.png),
[before 390 dark](before-390-dark.png), [after 390 dark](after-390-dark.png),
[before 1280 light](before-1280-light.png), [after 1280 light](after-1280-light.png),
[before 1280 dark](before-1280-dark.png), and [after 1280 dark](after-1280-dark.png).
Each capture loaded the editor after an HTTP 200 response and recorded no browser errors or failed requests.
The gallery captures show the previous checkout and the changed specimen at
[390 light before](gallery-before-390-light.png), [390 light after](gallery-after-390-light.png),
[390 dark before](gallery-before-390-dark.png), [390 dark after](gallery-after-390-dark.png),
[1440 light before](gallery-before-1440-light.png), [1440 light after](gallery-after-1440-light.png),
[1440 dark before](gallery-before-1440-dark.png), and [1440 dark after](gallery-after-1440-dark.png).

`npx vitest run tests/unit/task-editor.test.js -t 'editor day names|heads the editor|updates the heading' --no-color` (exit 1)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0320-head-the-task-editor-with-a-status-icon

 ❯ tests/unit/task-editor.test.js (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/task-editor.test.js [ tests/unit/task-editor.test.js ]
Error: Failed to resolve import "../../src/js/views/editor-day.js" from "tests/unit/task-editor.test.js". Does the file exist?
  Plugin: vite:import-analysis
  File: C:/Dev-Projects/todos.webapp/.plan/work/T0320-head-the-task-editor-with-a-status-icon/tests/unit/task-editor.test.js:16:39
  14 |  describe('editor day names', () => {
  15 |    it('uses the task timezone across midnight and includes years and full tooltips', async () => {
  16 |      const { editorDay } = await import('../../src/js/views/editor-day.js');
     |                                         ^
  17 |      const options = { locale: 'en-GB', timeZone: 'Europe/Brussels', now: new Date('2026-11-17T23:30:00Z') };
  18 |      expect(editorDay('2026-11-18T12:30:00Z', options)).toEqual({ text: 'Today', title: 'Wed 18 Nov 2026, 13:30' });
 ❯ TransformPluginContext._formatLog ../../../node_modules/vite/dist/node/chunks/node.js:8803:39
 ❯ TransformPluginContext.error ../../../node_modules/vite/dist/node/chunks/node.js:8800:14
 ❯ resolveId ../../../node_modules/vite/dist/node/chunks/node.js:26594:18
 ❯ ../../../node_modules/vite/dist/node/chunks/node.js:26693:23
 ❯ TransformPluginContext.transform ../../../node_modules/vite/dist/node/chunks/node.js:26666:4
 ❯ EnvironmentPluginContainer.transform ../../../node_modules/vite/dist/node/chunks/node.js:8582:14
 ❯ loadAndTransform ../../../node_modules/vite/dist/node/chunks/node.js:20155:26

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  00:46:48
   Duration  4.84s (environment 99%)
```

`npx playwright test tests/e2e/task-editor.spec.js -g 'shows status in the heading' --reporter=line` (exit 1)

```text

[WebServer] (node:27192) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 1 test using 1 worker

(node:32464) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)



(node:32464) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)

[1/1] [chromium] › tests\e2e\task-editor.spec.js:63:1 › shows status in the heading and pins the tab band
  1) [chromium] › tests\e2e\task-editor.spec.js:63:1 › shows status in the heading and pins the tab band 

    Error: expect(locator).toHaveAttribute(expected) failed

    Locator: locator('[data-editor-slot] .editor-panel').locator('[data-part="heading"] use')
    Expected pattern: /status-/
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toHaveAttribute" locator('[data-editor-slot] .editor-panel').locator('[data-part="heading"] use') with timeout 5000ms
      - waiting for locator('[data-editor-slot] .editor-panel').locator('[data-part="heading"] use')


      64 |   await seed(page);
      65 |   const panel = await openEditor(page);
    > 66 |   await expect(panel.locator('[data-part="heading"] use')).toHaveAttribute('href', /status-/);
         |                                                            ^
      67 |   await expect(panel.locator('[data-tab="status"] .task-editor__status')).toHaveCount(0);
      68 |   await expect(panel.getByRole('tablist', { name: 'Task sections' })).toHaveCSS('position', 'sticky');
      69 |   await showTab(panel, 'Notes');
        at C:\Dev-Projects\todos.webapp\.plan\work\T0320-head-the-task-editor-with-a-status-icon\tests\e2e\task-editor.spec.js:66:60

    Error Context: test-results\task-editor-shows-status-i-42b8e-ading-and-pins-the-tab-band-chromium\error-context.md

[... 11 lines omitted ...]
```

`npx vitest run tests/unit/task-editor.test.js -t 'editor day names|heads the editor|updates the heading' --no-color` (exit 1)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0320-head-the-task-editor-with-a-status-icon

 ❯ tests/unit/task-editor.test.js (129 tests | 2 failed | 126 skipped) 1235ms
   ❯ mountTaskEditor (68)
     × heads the editor with the status icon and words outside the Status tab 105ms
     × updates the heading when the occurrence status changes 1054ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > heads the editor with the status icon and words outside the Status tab
TypeError: Cannot read properties of null (reading 'getAttribute')
 ❯ tests/unit/task-editor.test.js:167:40
    165|   it('heads the editor with the status icon and words outside the Stat…
    166|     const heading = document.querySelector('[data-part="heading"]');
    167|     expect(heading.querySelector('use').getAttribute('href')).toBe('im…
       |                                        ^
    168|     expect(heading.textContent).toContain('To do');
    169|     expect(document.querySelector('[data-tab="status"] .task-editor__s…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > updates the heading when the occurrence status changes
AssertionError: expected undefined to be 'img/icons.svg#status-completed' // Object.is equality

- Expected:
"img/icons.svg#status-completed"

+ Received:
undefined

 ❯ tests/unit/task-editor.test.js:176:8
    174|     store.listeners.forEach((listener) => listener({ operation: 'postE…
    175|     await vi.waitFor(() => expect(document.querySelector('[data-part="…
    176|       .toBe('img/icons.svg#status-completed'));
       |        ^
    177|     expect(document.querySelector('[data-part="heading"]').textContent…
    178|   });

[... 7 lines omitted ...]
```

`npm test -- --no-color` (exit 1)

```text

> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0320-head-the-task-editor-with-a-status-icon

 ❯ tests/unit/tokens.test.js (220 tests | 1 failed) 360ms
   ❯ stylesheets outside tokens.css (6)
     × scale no token by a bare number in views.css, using size tokens instead 15ms
 ❯ tests/unit/design-system.test.js (11 tests | 1 failed) 391ms
   ❯ the vendored design system (8)
     × passes the vendored integrity and conformance checks 258ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/design-system.test.js > the vendored design system > passes the vendored integrity and conformance checks
AssertionError: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "src/css/views.css: fixed or sticky position outside shell",
+ ]

 ❯ tests/unit/design-system.test.js:116:41
    114|     expect(result.integrity.errors).toEqual([]);
    115|     expect(result.conformance.errors).toEqual([]);
    116|     expect(result.conformance.warnings).toEqual([]);
       |                                         ^
    117|   });
    118|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/tokens.test.js > stylesheets outside tokens.css > scale no token by a bare number in views.css, using size tokens instead
AssertionError: expected [ …(2) ] to deeply equal []

```

```text
- Expected
+ Received

- []
+ [
+   "margin-inline: calc(-1 * var(--space-4));",
+   "margin-block-start: calc((var(--text-lg) * 1.5 - var(--icon-md)) / 2);",
+ ]

 ❯ tests/unit/tokens.test.js:383:52
    381|       const lines = existsSync(path) ? stripComments(readFileSync(path…
    382|       const offenders = lines.filter((line) => line === 'missing' || /…
    383|       expect(offenders.map((line) => line.trim())).toEqual([]);
       |                                                    ^
    384|     });
    385|   }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed | 75 passed (77)
      Tests  2 failed | 2209 passed (2211)
   Start at  00:55:47
   Duration  22.90s (tests 50%, environment 36%, import 8%, transform 4%, worker 1%, setup 1%)

    Isolate  77 workers spawned · ~890ms startup each (spawn + environment, per file)
             at least ~8.90s faster with isolate: false — reuses workers across files instead of one per file
```

`npm test -- --no-color` (exit 0)

```text

> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0320-head-the-task-editor-with-a-status-icon


 Test Files  77 passed (77)
      Tests  2211 passed (2211)
   Start at  00:56:45
   Duration  21.40s (tests 52%, environment 36%, import 9%, transform 2%, worker 1%, setup 1%)

    Isolate  77 workers spawned · ~869ms startup each (spawn + environment, per file)
             at least ~8.69s faster with isolate: false — reuses workers across files instead of one per file
```

`npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js --reporter=line` (exit 1)

```text

[WebServer] (node:25408) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 48 tests using 4 workers

(node:30848) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)



(node:15228) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)

(node:9212) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)




(node:31596) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:30848) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)


(node:15228) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)


(node:9212) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)




(node:31596) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
[1/48] [chromium] › tests\e2e\task-editor.spec.js:137:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 1440 px
[2/48] [chromium] › tests\e2e\task-editor.spec.js:110:1 › keeps History selected and focused when the first task read finishes
```

```text
[3/48] [chromium] › tests\e2e\task-editor.spec.js:137:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 390 px
[4/48] [chromium] › tests\e2e\task-editor.spec.js:63:1 › shows status in the heading and pins the tab band
[5/48] [chromium] › tests\e2e\task-editor.spec.js:224:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 390 px
[6/48] [chromium] › tests\e2e\task-editor.spec.js:224:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 1440 px
[7/48] [chromium] › tests\e2e\task-editor.spec.js:309:3 › the editor shows labels on the left and fields and buttons in a right-hand column, compact
[8/48] [chromium] › tests\e2e\task-editor.spec.js:309:3 › the editor shows labels on the left and fields and buttons in a right-hand column, wide
[9/48] [chromium] › tests\e2e\task-editor.spec.js:309:3 › the editor shows labels on the left and fields and buttons in a right-hand column, narrowest wide panel
[10/48] [chromium] › tests\e2e\task-editor.spec.js:360:3 › the description stays above the tabs while a long history scrolls and loads more, on a narrow phone
[11/48] [chromium] › tests\e2e\task-editor.spec.js:360:3 › the description stays above the tabs while a long history scrolls and loads more, on a wide screen
[12/48] [chromium] › tests\e2e\task-editor.spec.js:406:1 › a click on the row of the open task closes the editor, and another row switches it
[13/48] [chromium] › tests\e2e\task-editor.spec.js:419:1 › every field saves on change without a Save button, and the changes survive a reload (TSK-1 to TSK-7)
[14/48] [chromium] › tests\e2e\task-editor.spec.js:468:1 › ticks a target-3 task to 3/3 and edits its deadline through the lifecycle rules in local mode
[15/48] [chromium] › tests\e2e\task-editor.spec.js:521:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start
[16/48] [chromium] › tests\e2e\task-editor.spec.js:562:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22)
  1) [chromium] › tests\e2e\task-editor.spec.js:360:3 › the description stays above the tabs while a long history scrolls and loads more, on a narrow phone 

    Error: expect(locator).toHaveText(expected) failed

    Locator:  locator('[data-editor-slot] .editor-panel').locator('[data-part="heading"]')
    Expected: "Water the plants on the balcony and in the kitchen, and check whether the basil needs a bigger pot before the winter"
    Received: "Water the plants on the balcony and in the kitchen, and check whether the basil needs a bigger pot before the winterIn progress"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" locator('[data-editor-slot] .editor-panel').locator('[data-part="heading"]') with timeout 5000ms
      - waiting for locator('[data-editor-slot] .editor-panel').locator('[data-part="heading"]')
        13 × locator resolved to <div data-part="heading" class="task-editor__heading" title="Water the plants on the balcony and in the kitchen, and check whether the basil needs a bigger pot before the winter">…</div>
           - unexpected value "Water the plants on the balcony and in the kitchen, and check whether the basil needs a bigger pot before the winterIn progress"


      377 |     const panel = page.locator('[data-editor-slot] .editor-panel');
      378 |     const heading = panel.locator('[data-part="heading"]');
    > 379 |     await expect(heading).toHaveText(description);
          |                           ^
      380 |     await showTab(panel, 'History');
      381 |     const events = panel.locator('table[data-history="events"] tbody tr');
      382 |     await expect(events).toHaveCount(20);
        at C:\Dev-Projects\todos.webapp\.plan\work\T0320-head-the-task-editor-with-a-status-icon\tests\e2e\task-editor.spec.js:379:27

    Error Context: test-results\task-editor-the-descriptio-4f443-oads-more-on-a-narrow-phone-chromium\error-context.md
```

```text

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\task-editor-the-descriptio-4f443-oads-more-on-a-narrow-phone-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\task-editor-the-descriptio-4f443-oads-more-on-a-narrow-phone-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────


[17/48] [chromium] › tests\e2e\task-editor.spec.js:640:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8)
(node:19132) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)


  2) [chromium] › tests\e2e\task-editor.spec.js:360:3 › the description stays above the tabs while a long history scrolls and loads more, on a wide screen 

    Error: expect(locator).toHaveText(expected) failed

    Locator:  locator('[data-editor-slot] .editor-panel').locator('[data-part="heading"]')
    Expected: "Water the plants on the balcony and in the kitchen, and check whether the basil needs a bigger pot before the winter"
    Received: "Water the plants on the balcony and in the kitchen, and check whether the basil needs a bigger pot before the winterIn progress"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" locator('[data-editor-slot] .editor-panel').locator('[data-part="heading"]') with timeout 5000ms
      - waiting for locator('[data-editor-slot] .editor-panel').locator('[data-part="heading"]')
        13 × locator resolved to <div data-part="heading" class="task-editor__heading" title="Water the plants on the balcony and in the kitchen, and check whether the basil needs a bigger pot before the winter">…</div>
           - unexpected value "Water the plants on the balcony and in the kitchen, and check whether the basil needs a bigger pot before the winterIn progress"


      377 |     const panel = page.locator('[data-editor-slot] .editor-panel');
      378 |     const heading = panel.locator('[data-part="heading"]');
    > 379 |     await expect(heading).toHaveText(description);
          |                           ^
      380 |     await showTab(panel, 'History');
      381 |     const events = panel.locator('table[data-history="events"] tbody tr');
      382 |     await expect(events).toHaveCount(20);
        at C:\Dev-Projects\todos.webapp\.plan\work\T0320-head-the-task-editor-with-a-status-icon\tests\e2e\task-editor.spec.js:379:27

```

```text
    Error Context: test-results\task-editor-the-descriptio-f2fcc-loads-more-on-a-wide-screen-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\task-editor-the-descriptio-f2fcc-loads-more-on-a-wide-screen-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\task-editor-the-descriptio-f2fcc-loads-more-on-a-wide-screen-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────


(node:19132) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)


[18/48] [chromium] › tests\e2e\task-editor.spec.js:612:1 › typing a due date by keyboard saves nothing until focus leaves the due fields
[19/48] [chromium] › tests\e2e\task-editor.spec.js:700:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6)
[20/48] [chromium] › tests\e2e\task-editor.spec.js:732:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20)
(node:9820) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)


(node:9820) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)


[21/48] [chromium] › tests\e2e\task-editor.spec.js:666:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5)
[22/48] [chromium] › tests\e2e\task-editor.spec.js:779:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration
[23/48] [chromium] › tests\e2e\task-editor.spec.js:800:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over
[24/48] [chromium] › tests\e2e\task-editor.spec.js:836:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global
[25/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark
[26/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark
[27/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark
[28/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark
[29/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark
[30/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark
[31/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark
[32/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark
[33/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark
[34/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark
```

```text
[35/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark
[36/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark
[37/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark
[38/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark
[39/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark
[40/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark
[41/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark
[42/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark
[43/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark
[44/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark
[45/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark
[46/48] [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview
[47/48] [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone
[48/48] [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app
  2 failed
    [chromium] › tests\e2e\task-editor.spec.js:360:3 › the description stays above the tabs while a long history scrolls and loads more, on a narrow phone 
    [chromium] › tests\e2e\task-editor.spec.js:360:3 › the description stays above the tabs while a long history scrolls and loads more, on a wide screen 
  46 passed (42.6s)
```

`npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js --reporter=line` (exit 0)

[... 52 lines omitted ...]

```text
[15/48] [chromium] › tests\e2e\task-editor.spec.js:526:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start
[16/48] [chromium] › tests\e2e\task-editor.spec.js:567:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22)
[17/48] [chromium] › tests\e2e\task-editor.spec.js:617:1 › typing a due date by keyboard saves nothing until focus leaves the due fields
[18/48] [chromium] › tests\e2e\task-editor.spec.js:645:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8)
[19/48] [chromium] › tests\e2e\task-editor.spec.js:671:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5)
[20/48] [chromium] › tests\e2e\task-editor.spec.js:705:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6)
[21/48] [chromium] › tests\e2e\task-editor.spec.js:737:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20)
[22/48] [chromium] › tests\e2e\task-editor.spec.js:784:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration
[23/48] [chromium] › tests\e2e\task-editor.spec.js:805:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over
[24/48] [chromium] › tests\e2e\task-editor.spec.js:841:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global
[25/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark
[26/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark
[27/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark
[28/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark
[29/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark
[30/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark
[31/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark
[32/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark
[33/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark
[34/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark
[35/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark
[36/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark
[37/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark
[38/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark
[39/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark
[40/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark
[41/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark
[42/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark
[43/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark
[44/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark
[45/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark
[46/48] [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview
[47/48] [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone
[48/48] [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app
  48 passed (40.6s)
```

`npx playwright test tests/e2e/t0320-capture.spec.js tests/e2e/gallery.spec.js tests/e2e/gallery-app.spec.js --workers=2 --reporter=line` (exit 0)

[... 46 lines omitted ...]

```text
[25/38] [chromium] › tests\e2e\gallery-app.spec.js:430:3 › status icon colors survive hover in the dark theme
[26/38] [chromium] › tests\e2e\gallery.spec.js:62:5 › gallery renders cleanly at 390 px in the light theme
[27/38] [chromium] › tests\e2e\gallery.spec.js:62:5 › gallery renders cleanly at 390 px in the dark theme
[28/38] [chromium] › tests\e2e\gallery.spec.js:62:5 › gallery renders cleanly at 1440 px in the light theme
[29/38] [chromium] › tests\e2e\gallery.spec.js:62:5 › gallery renders cleanly at 1440 px in the dark theme
[30/38] [chromium] › tests\e2e\gallery.spec.js:106:1 › gallery follows the system theme when System is selected
[31/38] [chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery before 390 light
[chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery before 390 light




[32/38] [chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery after 390 light
[33/38] [chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery before 390 dark

[chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery before 390 dark



[34/38] [chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery after 390 dark
[35/38] [chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery before 1440 light
[chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery before 1440 light




[36/38] [chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery after 1440 light
[37/38] [chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery before 1440 dark

[chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery before 1440 dark



[38/38] [chromium] › tests\e2e\t0320-capture.spec.js:8:7 › gallery after 1440 dark
  38 passed (25.7s)
```

`npx vitest run tests/unit/app-icons.test.js --no-color` (exit 0)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0320-head-the-task-editor-with-a-status-icon


 Test Files  1 passed (1)
      Tests  9 passed (9)
   Start at  01:01:29
   Duration  1.21s (import 89%, tests 7%, transform 2%, setup 2%, worker 1%)
```

`lint-markdown check docs/specs/ui-design.md` (exit 0)

```text
All 1 markdown files passed linting.
```

`npx eslint src/js/views/editor-day.js src/js/views/task-editor.js src/js/views/notes.js src/js/views/task-history.js tests/unit/task-editor.test.js tests/unit/design-system.test.js tests/e2e/task-editor.spec.js` (exit 0)

No output.

`node scripts/check-sw-version.mjs` (exit 0)

```text
OK: 168 precached files match VERSION 2026-12-01.4.
```

`npm test -- --no-color` (exit 0)


```text

> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0320-head-the-task-editor-with-a-status-icon


 Test Files  77 passed (77)
      Tests  2211 passed (2211)
   Start at  01:02:33
   Duration  21.02s (tests 52%, environment 36%, import 8%, transform 2%, setup 1%, worker 1%)

    Isolate  77 workers spawned · ~845ms startup each (spawn + environment, per file)
             at least ~8.45s faster with isolate: false — reuses workers across files instead of one per file
```

`npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js --reporter=line` (exit 0)

[... 52 lines omitted ...]

```text
[15/48] [chromium] › tests\e2e\task-editor.spec.js:526:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start
[16/48] [chromium] › tests\e2e\task-editor.spec.js:567:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22)
[17/48] [chromium] › tests\e2e\task-editor.spec.js:617:1 › typing a due date by keyboard saves nothing until focus leaves the due fields
[18/48] [chromium] › tests\e2e\task-editor.spec.js:645:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8)
[19/48] [chromium] › tests\e2e\task-editor.spec.js:671:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5)
[20/48] [chromium] › tests\e2e\task-editor.spec.js:705:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6)
[21/48] [chromium] › tests\e2e\task-editor.spec.js:737:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20)
[22/48] [chromium] › tests\e2e\task-editor.spec.js:784:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration
[23/48] [chromium] › tests\e2e\task-editor.spec.js:805:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over
[24/48] [chromium] › tests\e2e\task-editor.spec.js:841:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global
[25/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark
[26/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark
[27/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark
[28/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark
[29/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark
[30/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark
[31/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark
[32/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark
[33/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark
[34/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark
[35/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark
[36/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark
[37/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark
[38/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark
[39/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark
[40/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark
[41/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark
[42/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark
[43/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark
[44/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark
[45/48] [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark
[46/48] [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview
[47/48] [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone
[48/48] [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app
  48 passed (40.3s)
```

`node scripts/check-sw-version.mjs` (exit 0)

```text
OK: 168 precached files match VERSION 2026-12-01.5.
```

`npm test -- --no-color` (exit 1)

```text

> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0320-head-the-task-editor-with-a-status-icon

 ❯ tests/unit/wireframes.test.js (7 tests | 1 failed) 86ms
   ❯ the UI wireframe page (7)
     × marks its data as examples, with only example addresses 27ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/wireframes.test.js > the UI wireframe page > marks its data as examples, with only example addresses
AssertionError: expected [ 'carol@example.com.' ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "carol@example.com.",
+ ]

 ❯ tests/unit/wireframes.test.js:47:82
     45|     expect(page()).toContain('Example data');
     46|     const addresses = [...page().matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)]…
     47|     expect(addresses.filter((address) => !/@example\.(com|org)$/.test(…
       |                                                                                  ^
     48|   });
     49|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 76 passed (77)
      Tests  1 failed | 2217 passed (2218)
   Start at  01:09:36
   Duration  21.34s (tests 51%, environment 37%, import 8%, transform 2%, worker 1%, setup 1%)

```

```text
    Isolate  77 workers spawned · ~866ms startup each (spawn + environment, per file)
             at least ~8.66s faster with isolate: false — reuses workers across files instead of one per file
```

`npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js tests/e2e/sharing.spec.js tests/e2e/shell.spec.js --reporter=line` (exit 0)

[... 94 lines omitted ...]

```text
[57/90] [chromium] › tests\e2e\task-editor.spec.js:526:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start
[58/90] [chromium] › tests\e2e\task-editor.spec.js:567:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22)
[59/90] [chromium] › tests\e2e\task-editor.spec.js:617:1 › typing a due date by keyboard saves nothing until focus leaves the due fields
[60/90] [chromium] › tests\e2e\task-editor.spec.js:645:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8)
[61/90] [chromium] › tests\e2e\task-editor.spec.js:671:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5)
[62/90] [chromium] › tests\e2e\task-editor.spec.js:705:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6)
[63/90] [chromium] › tests\e2e\task-editor.spec.js:737:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20)
[64/90] [chromium] › tests\e2e\task-editor.spec.js:784:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration
[65/90] [chromium] › tests\e2e\task-editor.spec.js:805:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over
[66/90] [chromium] › tests\e2e\task-editor.spec.js:841:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global
[67/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark
[68/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark
[69/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark
[70/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark
[71/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark
[72/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark
[73/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark
[74/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark
[75/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark
[76/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark
[77/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark
[78/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark
[79/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark
[80/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark
[81/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark
[82/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark
[83/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark
[84/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark
[85/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark
[86/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark
[87/90] [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark
[88/90] [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview
[89/90] [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone
[90/90] [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app
  90 passed (1.2m)
```
