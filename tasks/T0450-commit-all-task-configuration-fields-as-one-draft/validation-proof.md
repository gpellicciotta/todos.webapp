## Walkthrough & Validation

### Summary
- One Configuration draft replaces `draftGroup`, `goalGroup`, `recurrenceGroup`, and the per-field saves in `task-editor.js`.
- A sticky `[data-part="config-actions"]` bar ends the Configuration tab: secondary `Cancel`, primary `Save`, and a save error line.
- Save stores the rules in one `updateRules`, then the description, then the drafted list joins, creations, and removals.
- Escape restores a changed field through `field-restore.js`; elsewhere the panel asks "Discard changes?" through `hasChanges`.
- The goal line, Due, When overdue, and the window note follow the draft values.

### Red phase (before the implementation)
Command: `npx vitest run tests/unit/task-editor.test.js` — exit code 1.

```text
[... 9 failing test lines and 36 FAIL headers omitted ...]
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > status actions and lifecycle rules > one Configuration draft
(T0450) > writes nothing while Description, a list chip, Goal, and Recurrence change, then writes them all with Save
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > status actions and lifecycle rules > one Configuration draft
(T0450) > restores only the changed field on Escape in it, and asks "Discard changes?" on Escape elsewhere
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > status actions and lifecycle rules > one Configuration draft
(T0450) > keeps the draft across tabs, shows the bar on Configuration only, and asks before Close drops it
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > writes neither a typed due date nor a description when the
editor closes before Save
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > tabs > selects the hidden tab of a field error and focuses
that field
 Test Files  1 failed (1)
      Tests  45 failed | 162 passed (207)
   Duration  16.91s (tests 89%, environment 5%, transform 4%, import 1%)
```

Command: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/list.spec.js -g "T0450|waits for Save|drafts adding|writes nothing until Save|removes a task from the list on Save"` — exit code 1.

```text
  ✘  1 [chromium] › tests\e2e\list.spec.js:332:3 › List screen › the Lists section of the editor Configuration tab
removes a task from the list on Save, and its row leaves (TSK-8) (7.3s)
  ✘  2 [chromium] › tests\e2e\task-editor.spec.js:762:1 › every Configuration field waits for Save, and the saved
changes survive a reload (TSK-1 to TSK-7) (7.3s)
  ✘  3 [chromium] › tests\e2e\task-editor.spec.js:894:3 › all Configuration fields form one draft with one Save and
Cancel bar fixed to the panel bottom (T0450) at 390px (6.9s)
  ✘  4 [chromium] › tests\e2e\task-editor.spec.js:894:3 › all Configuration fields form one draft with one Save and
Cancel bar fixed to the panel bottom (T0450) at 1280px (6.9s)
  ✘  5 [chromium] › tests\e2e\task-editor.spec.js:1271:1 › typing a due date by keyboard writes nothing until Save,
not even once focus leaves the due fields (2.6s)
  ✘  6 [chromium] › tests\e2e\task-editor.spec.js:1302:1 › the Add to list box drafts adding the task to an existing
list or a new one, and chips removing it, until Save (TSK-8) (7.0s)
    Error: expect(locator).toHaveCount(expected) failed
    Error: expect(locator).toHaveCount(expected) failed
    Error: expect(locator).toHaveText(expected) failed
    Error: expect(locator).toHaveText(expected) failed
    Error: expect(received).toBeNull()
    Error: expect(locator).toHaveCount(expected) failed
  6 failed
```

### Green phase (after the implementation)
Command: `npx vitest run tests/unit/task-editor.test.js` — exit code 0.

```text
 Test Files  1 passed (1)
      Tests  207 passed (207)
   Duration  18.01s (tests 93%, environment 4%, transform 2%, import 1%)
```

Command: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/list.spec.js` — exit code 0.
It runs the T0450 bar test at 390 and 1280 px, with its geometry checks, and every other task editor test.

```text
  94 passed (1.9m)
```

Command: `npx vitest run` (the whole fast suite, after the docs and service worker bump) — exit code 0.

```text
 Test Files  95 passed (95)
      Tests  2796 passed (2796)
   Duration  58.71s (tests 58%, environment 30%, import 8%, transform 2%, setup 1%, worker 1%)
```

The first whole-suite run failed once in `design-system.test.js`: the bar adds a third allowed sticky warning.
The test now expects three warnings and names the bar; the run above includes it.

Command: `npx playwright test tests/e2e/all-tasks.spec.js tests/e2e/editor-spacing.spec.js tests/e2e/stats.spec.js tests/e2e/sharing.spec.js tests/e2e/lists.spec.js tests/e2e/add-bar-lists.spec.js tests/e2e/focus.spec.js tests/e2e/wireframes.spec.js tests/e2e/gallery-app.spec.js tests/e2e/quick-log-food.spec.js` — exit code 0.

```text
  262 passed (4.6m)
```

Command: `npx playwright test tests/e2e/wireframes.spec.js` (after the wireframe edit) — exit code 0.

```text
  79 passed (1.9m)
```

Command: `npx eslint .` — exit code 0, no output.

Command: `node scripts/check-sw-version.mjs --update`, then `node scripts/check-sw-version.mjs` — exit code 0.

```text
OK: wrote 185 hashes for VERSION 2026-12-12.1 to C:\Dev-Projects\todos.webapp\.plan\work\T0450-commit-all-task-configuration-fields-as-one-draft\scripts\sw-precache-hashes.json
OK: 185 precached files match VERSION 2026-12-12.1.
```

### Screenshots
Before: two Save and Cancel pairs, one under Goal and one under Recurrence; the goal line shows the stored goal.
After: one bar at the panel bottom, at the top and at the end of the scroll; the goal line shows the draft.
A temporary capture spec took both sets at 390 and 1280 px in both themes and was deleted afterwards.

| State  | 390 px light                                       | 390 px dark                                      | 1280 px light                                        | 1280 px dark                                       |
| :----- | :------------------------------------------------- | :----------------------------------------------- | :--------------------------------------------------- | :------------------------------------------------- |
| Before | [top](before-390-light-top.png)                    | [bottom](before-390-dark-bottom.png)             | [top](before-1280-light-top.png)                     | [bottom](before-1280-dark-bottom.png)              |
| After  | [top](after-390-light-top.png)                     | [bottom](after-390-dark-bottom.png)              | [top](after-1280-light-top.png)                      | [bottom](after-1280-dark-bottom.png)               |

### Merge of main (integration conflict fix)
Conflicts in `CHANGELOG.md`, `docs/specs/ui-design.md`, and `scripts/sw-precache-hashes.json` were resolved in merge commit `34cd4978`.
Both branches had used VERSION `2026-12-12.1`, so the merge bumps it to `2026-12-12.2` and regenerates the hashes.

Command: `node scripts/check-sw-version.mjs` — exit code 0.

```text
OK: 185 precached files match VERSION 2026-12-12.2.
```

Command: `npx vitest run` — exit code 0.

```text
 Test Files  95 passed (95)
      Tests  2799 passed (2799)
   Duration  62.76s (tests 57%, environment 31%, import 8%, transform 2%, setup 1%, worker 1%)
```

Command: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/list.spec.js tests/e2e/lists.spec.js tests/e2e/wireframes.spec.js` — exit code 0.

```text
  190 passed (4.1m)
```

Command: `npx eslint .` — exit code 0, no output.
