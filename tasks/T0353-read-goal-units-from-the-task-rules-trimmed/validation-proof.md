## Walkthrough & Validation

Root cause: `progressOf` read the unit from the occurrence; synced occurrences carry none.
Fix: screens pass the task rules, whose trimmed `goal-unit` names the unit.

### Red phase

`npx vitest run tests/unit/progress.test.js` exit code 1:

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp
 ❯ tests/unit/progress.test.js (20 tests | 2 failed) 43ms
   ❯ progressOf (8)
     × takes the unit from the task rules, since synced occurrences carry none 9ms
     × trims the unit and reads a blank one as none 1ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/progress.test.js > progressOf > takes the unit from the task rules, since synced occurrences carry none
AssertionError: expected null to be 'kcal' // Object.is equality
- Expected:
"kcal"
+ Received:
null
 ❯ tests/unit/progress.test.js:46:62
     44|   it('takes the unit from the task rules, since synced occurrences car…
     45|     const synced = occurrence({ 'goal-direction': 'at-most', 'goal-mea…
     46|     expect(progressOf(synced, { 'goal-unit': 'kcal' }).unit).toBe('kca…
       |                                                              ^
     47|     expect(progressOf(occurrence({ 'goal-measure': 'reading', 'goal-un…
     48|     expect(progressOf(occurrence({ 'goal-measure': 'amount', 'goal-uni…
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯
 FAIL  tests/unit/progress.test.js > progressOf > trims the unit and reads a blank one as none
AssertionError: expected null to be 'kcal' // Object.is equality
- Expected:
"kcal"
+ Received:
null
 ❯ tests/unit/progress.test.js:56:98
     54|
     55|   it('trims the unit and reads a blank one as none', () => {
     56|     expect(progressOf(occurrence({ 'goal-measure': 'amount' }), { 'goa…
       |                                                                                                  ^
     57|     expect(progressOf(occurrence({ 'goal-measure': 'amount', 'goal-uni…
     58|     expect(progressOf(occurrence({ 'goal-measure': 'amount' }), { 'goa…
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
 Test Files  1 failed (1)
      Tests  2 failed | 18 passed (20)
   Start at  08:21:22
   Duration  278ms (tests 47%, transform 19%, import 16%, setup 12%, worker 7%)
```

`npx playwright test tests/e2e/quick-log-food.spec.js -g "synced kcal"` exit code 1:

```text
Running 1 test using 1 worker
  x  1 [chromium] › tests\e2e\quick-log-food.spec.js:208:1 › shows the unit and food pickers of a synced kcal goal whose occurrence has no unit (9.0s)
  1) [chromium] › tests\e2e\quick-log-food.spec.js:208:1 › shows the unit and food pickers of a synced kcal goal whose occurrence has no unit
    Error: expect(locator).toContainText(expected) failed
    Locator: locator('.task-row').filter({ hasText: 'Synced calories' }).locator('.task-row__progress')
    Expected substring: "1,600 kcal"
    Received string:    "0 / max 1,600"
    Timeout: 5000ms
    Call log:
      - Expect "toContainText" locator('.task-row').filter({ hasText: 'Synced calories' }).locator('.task-row__progress') with timeout 5000ms
      - waiting for locator('.task-row').filter({ hasText: 'Synced calories' }).locator('.task-row__progress')
        14 × locator resolved to <span class="task-row__progress">0 / max 1,600</span>
           - unexpected value "0 / max 1,600"
      265 |       await page.evaluate(() => delete document.documentElement.dataset.theme);
      266 |     }
    > 267 |     await expect(row.locator('.task-row__progress')).toContainText('1,600 kcal');
          |                                                      ^
      268 |     await expect(quick.locator('.quick-log__unit')).toHaveText('kcal');
      269 |     await expect(quick.getByRole('combobox', { name: 'Food' })).toBeVisible();
      270 |     await quick.getByRole('button', { name: 'Close the quick log' }).click();
        at C:\Dev-Projects\todos.webapp\tests\e2e\quick-log-food.spec.js:267:54
    Error Context: test-results\quick-log-food-shows-the-u-581c1-hose-occurrence-has-no-unit-chromium\error-context.md
    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\quick-log-food-shows-the-u-581c1-hose-occurrence-has-no-unit-chromium\trace.zip
    Usage:
        npx playwright show-trace test-results\quick-log-food-shows-the-u-581c1-hose-occurrence-has-no-unit-chromium\trace.zip
    ────────────────────────────────────────────────────────────────────────────────────────────────
  1 failed
    [chromium] › tests\e2e\quick-log-food.spec.js:208:1 › shows the unit and food pickers of a synced kcal goal whose occurrence has no unit
```

### Green phase

`npx vitest run` exit code 0:

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp
 Test Files  87 passed (87)
      Tests  2372 passed (2372)
   Start at  08:23:42
   Duration  30.57s (tests 52%, environment 37%, import 7%, transform 3%, worker 1%, setup 1%)
    Isolate  87 workers spawned · ~1.13s startup each (spawn + environment, per file)
             at least ~12.88s faster with isolate: false — reuses workers across files instead of one per file
```

`npx playwright test tests/e2e/quick-log-food.spec.js -g "synced kcal"` exit code 0:

```text
Running 1 test using 1 worker
  ok 1 [chromium] › tests\e2e\quick-log-food.spec.js:208:1 › shows the unit and food pickers of a synced kcal goal whose occurrence has no unit (2.0s)
  1 passed (3.7s)
```

Affected e2e specs: backup, editor-spacing, foods, list, quick-log-food, settings-sync, shell, task-editor, wireframes.

`npx playwright test tests/e2e/backup.spec.js tests/e2e/editor-spacing.spec.js tests/e2e/foods.spec.js tests/e2e/list.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/settings-sync.spec.js tests/e2e/shell.spec.js tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js` exit code 0:

```text
[... 156 lines omitted ...]
  ok 154 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (3.0s)
  ok 156 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (2.0s)
  ok 158 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (1.6s)
  ok 159 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.5s)
  ok 160 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.9s)
  160 passed (2.6m)
```

`npx eslint .` exit code 0, with no output.

### Screenshots

The synced kcal row and quick log, before and after, at 390 and 1280 px:

- 390 px light: [before](before-390-light.png), [after](after-390-light.png)
- 390 px dark: [before](before-390-dark.png), [after](after-390-dark.png)
- 1280 px light: [before](before-1280-light.png), [after](after-1280-light.png)
- 1280 px dark: [before](before-1280-dark.png), [after](after-1280-dark.png)

### Round 2: trimmed unit in the editor goal settings

Review round 1 noted the goal line read the stored unit untrimmed; the unit field did too.

`npx vitest run tests/unit/task-editor.test.js -t "trims a stored unit"` exit code 1:

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp
 ❯ tests/unit/task-editor.test.js (149 tests | 1 failed | 148 skipped) 282ms
   ❯ mountTaskEditor (72)
     ❯ status actions and lifecycle rules (30)
       ❯ goal (13)
         × trims a stored unit in the unit field and the goal line 278ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > status actions and lifecycle rules > goal > trims a stored unit in the unit field and the goal line
AssertionError: expected ' kcal ' to be 'kcal' // Object.is equality
Expected: "kcal"
Received: " kcal "
 ❯ tests/unit/task-editor.test.js:373:44
    371|       it('trims a stored unit in the unit field and the goal line', as…
    372|         await refillWith({ 'goal-direction': 'at-most', 'goal-measure'…
    373|         expect(control('goal-unit').value).toBe('kcal');
       |                                            ^
    374|         expect(part('goal-line').textContent).toBe(`The task succeeds …
    375|       });
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
 Test Files  1 failed (1)
      Tests  1 failed | 148 skipped (149)
   Start at  08:33:17
   Duration  1.78s (environment 58%, tests 18%, transform 15%, import 8%, setup 1%)
```

`npx vitest run` exit code 0:

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp
 Test Files  87 passed (87)
      Tests  2373 passed (2373)
   Start at  08:35:09
   Duration  30.89s (tests 52%, environment 37%, import 7%, transform 3%, worker 1%, setup 1%)
    Isolate  87 workers spawned · ~1.12s startup each (spawn + environment, per file)
             at least ~12.85s faster with isolate: false — reuses workers across files instead of one per file
```

`npx playwright test tests/e2e/task-editor.spec.js tests/e2e/quick-log-food.spec.js` exit code 0:

```text
[... 32 lines omitted ...]
  ok 32 [chromium] › tests\e2e\task-editor.spec.js:952:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over (4.2s)
  ok 33 [chromium] › tests\e2e\task-editor.spec.js:989:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (5.1s)
  33 passed (44.2s)
```

`npx eslint .` exit code 0, with no output.
