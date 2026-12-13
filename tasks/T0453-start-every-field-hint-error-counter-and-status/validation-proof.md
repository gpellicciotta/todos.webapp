## Walkthrough & Validation

### Summary of changes
- `tests/e2e/geometry.js`: `expectTextStartAligned` and `expectTextEndAligned`, with pure `assertTextStartAligned` and `assertTextEndAligned`.
  The message start comes from a DOM range over its contents; the field start is the control edge plus border and padding.
- `src/css/tokens.css`: `--field-text-inset`, the text inset of a field control, for message lines outside `.field`.
- `src/css/views.css`: the goal line and goal error take `--field-text-inset`.
  The time target error shares the column of the end-aligned hours and minutes pair and starts at the hours text.
  The comment counter ends where the comment text ends.
- `src/css/app-components.css`: in the wide entry form, the comment counter sits under the comment, not above Log.
- `docs/specs/visual-style-guide.md`: the field text start rule and the `--field-text-inset` token.
- `src/service-worker.js` and `scripts/sw-precache-hashes.json`: VERSION bump for the changed precached stylesheets.

### Audit
Measured in Chromium at 390 and 1280 px, message contents start versus field text start:

| Surface                              | Before                          | Action                      |
| :----------------------------------- | :------------------------------ | :-------------------------- |
| Task editor goal error               | 13 px left of the goal select   | Fixed                       |
| Task editor goal line (Target hint)  | 13 px left of the Target text   | Fixed                       |
| Task editor time target error        | 25 px (390), 34 px (1280) left  | Fixed                       |
| Quick-log comment counter            | Ends 13 px late; above Log wide | Fixed                       |
| Settings server URL error            | 0 px                            | Aligned via `.field`        |
| Import dialog file hint and error    | 0 px                            | Aligned via `.field`        |
| List editor description counter      | Ends 0 px                       | Aligned via `.field`        |
| Daily digest, foods Name and Info    | Inside `.field`                 | Aligned via vendored inset  |
| Quick-log error, Configuration error | Form-level line                 | Skipped, no single field    |
| Foods import error, no-settings hint | Dialog-level or radio group     | Skipped, no editable field  |
| Add-bar counter                      | Inside its control              | Skipped                     |

### Failing tests before the fix
Unit tests before the helpers existed (`npx vitest run tests/unit/geometry.test.js`, exit 1):

```text
 ❯ tests/unit/geometry.test.js (9 tests | 3 failed) 24ms
     × fails clearly when a message line shows no text 1ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/geometry.test.js > UI geometry assertions > verifies a message line starts where the text inside its field starts, within 1 px
TypeError: assertTextStartAligned is not a function
 FAIL  tests/unit/geometry.test.js > UI geometry assertions > verifies an end-aligned counter ends where the text inside its field ends, within 1 px
TypeError: assertTextEndAligned is not a function
 FAIL  tests/unit/geometry.test.js > UI geometry assertions > fails clearly when a message line shows no text
TypeError: expectTextStartAligned is not a function
```

Browser assertions before the CSS fix (`npx playwright test tests/e2e/task-editor.spec.js tests/e2e/list.spec.js -g "T0453|keeps the time target fields" --reporter=line`, exit 1):

```text
    Error: Expected vertical stack with at least 0px gap, got -187px (upper bottom 597px, lower top 410px).
    Error: Expected comment counter end within 1px, got message 358px vs field 345px (delta 13px).
    Error: Expected time target error start within 1px, got message 1050px vs field 1084.41px (delta 34.41px).
    Error: Expected time target error start within 1px, got message 169px vs field 194.41px (delta 25.41px).
    Error: Expected goal error start within 1px, got message 156px vs field 169px (delta 13px).
    Error: Expected goal error start within 1px, got message 1037px vs field 1050px (delta 13px).
  6 failed
```

Goal line assertion with the goal line inset removed (`npx playwright test tests/e2e/task-editor.spec.js -g "goal error starts" --reporter=line`, exit 1):

```text
    Error: Expected goal line start within 1px, got message 1037px vs field 1050px (delta 13px).
    Error: Expected goal line start within 1px, got message 156px vs field 169px (delta 13px).
  2 failed
```

### Passing checks after the fix
`npx eslint .`, exit 0, no output:

```text
```

`npx vitest run`, exit 0:

```text
 Test Files  96 passed (96)
      Tests  2830 passed (2830)
   Start at  08:00:49
   Duration  60.68s (tests 57%, environment 32%, import 9%, transform 2%, setup 1%, worker 1%)
```

`npx playwright test tests/e2e/task-editor.spec.js tests/e2e/list.spec.js tests/e2e/lists.spec.js tests/e2e/foods.spec.js --reporter=line`, exit 0:

```text
[147/148] [chromium] › tests\e2e\task-editor.spec.js:2830:3 › shows a pulsing skeleton of the task editor until it is complete, at 390px
[148/148] [chromium] › tests\e2e\task-editor.spec.js:2830:3 › shows a pulsing skeleton of the task editor until it is complete, at 1280px
  148 passed (3.1m)
```

`npx playwright test tests/e2e/wireframes.spec.js tests/e2e/editor-spacing.spec.js tests/e2e/quick-log-food.spec.js --reporter=line`, exit 0:

```text
[94/95] [chromium] › tests\e2e\wireframes.spec.js:1297:1 › loading skeleton rows align and keep their lines together, where the real rows start, at a phone and a desktop width (T0433)
[95/95] [chromium] › tests\e2e\wireframes.spec.js:1330:1 › loading skeletons hold still under reduced motion (T0433)
  95 passed (2.2m)
```

`node scripts/check-sw-version.mjs`, exit 0:

```text
OK: 185 precached files match VERSION 2026-12-13.1.
```

`tests/e2e/settings.spec.js`, named in the completion check, does not exist; no settings surface needed a fix.
The fixed surfaces' tests live in `task-editor.spec.js` and `list.spec.js`.

### Screenshots
| Surface            | 390 px before                                         | 390 px after                                        | 1280 px before                                         | 1280 px after                                        |
| :----------------- | :---------------------------------------------------- | :-------------------------------------------------- | :----------------------------------------------------- | :--------------------------------------------------- |
| Goal error         | [before](before-goal-error-390.png)                   | [after](after-goal-error-390.png)                   | [before](before-goal-error-1280.png)                   | [after](after-goal-error-1280.png)                   |
| Time target error  | [before](before-time-target-error-390.png)            | [after](after-time-target-error-390.png)            | [before](before-time-target-error-1280.png)            | [after](after-time-target-error-1280.png)            |
| Comment counter    | [before](before-comment-counter-390.png)              | [after](after-comment-counter-390.png)              | [before](before-comment-counter-1280.png)              | [after](after-comment-counter-1280.png)              |

The after goal screenshots show both the goal line and the goal error inset.

### Review round 1 rework
`git diff HEAD~1 -- docs/specs/visual-style-guide.md`, exit 0 (commit 5c80120f):

```text
 - End an end-aligned counter where the text inside its field ends.
+- Inset the messages of an end-aligned numeric field by the same amount on the end side.
 - Put such lines in a `.field` wrapper, or inset them with `--field-text-inset`; never with a new magic number.
```

No test parses the style guide; the change is documentation only, so code checks above still hold.
