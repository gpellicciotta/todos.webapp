## Walkthrough & Validation

Wireframes of the Calendar day grouping: four All tasks states and one View options state, in light and dark at 390 and 1280 px.
Screenshots: [shots/](shots/), for example [All tasks, 1280 px](shots/all-tasks-calendar-day-light-1280.png) and [All tasks, 390 px dark](shots/all-tasks-calendar-day-dark-390.png).

### Failing run before the wireframes exist

Command: `npx vitest run tests/unit/wireframes.test.js` (exit code 1)

```
 ❯ tests/unit/wireframes.test.js:151:46
    149|     const tasks = html.slice(html.indexOf("id: 'all-tasks'"), html.ind…
    150|     for (const id of ['calendar-day', 'calendar-collapsed', 'calendar-…
    151|       expect(tasks, `all-tasks state ${id}`).toContain(`state('${id}',…
       |                                              ^

 Test Files  1 failed (1)
      Tests  1 failed | 15 passed (16)
```

Command: `npx playwright test tests/e2e/wireframes.spec.js -g "Calendar day"` (exit code 1)

```
  3 failed
    [chromium] › tests\e2e\wireframes.spec.js:1101:1 › the Calendar day grouping draws one card per day in date order, aligned and in proximity, at a phone and a desktop width (VO-17)
    [chromium] › tests\e2e\wireframes.spec.js:1138:1 › the Calendar day groups show due times, put tasks without a time last, and keep a gap between cards (VO-17)
    [chromium] › tests\e2e\wireframes.spec.js:1166:1 › the view options offer Calendar day after Due date, keep Sort by on, and name the grouping on the info line (VO-9, VO-17)
```

### Passing run after the wireframes, spec text, and requirement

Command: `npx vitest run tests/unit/wireframes.test.js` (exit code 0)

```
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0413-design-a-calendar-day-grouping-of-the-task

 Test Files  1 passed (1)
      Tests  16 passed (16)
   Start at  17:14:11
   Duration  357ms (tests 57%, import 14%, transform 13%, setup 9%, worker 6%)
```

Command: `npx playwright test tests/e2e/wireframes.spec.js` (exit code 0)

```
  ✓  54 [chromium] › tests\e2e\wireframes.spec.js:1140:1 › the Calendar day groups show due times, put tasks without a time last, and keep a gap between cards (VO-17) (1.7s)
  ✓  55 [chromium] › tests\e2e\wireframes.spec.js:1168:1 › the view options offer Calendar day after Due date, keep Sort by on, and name the grouping on the info line (VO-9, VO-17) (1.4s)
  ✓  53 [chromium] › tests\e2e\wireframes.spec.js:1101:1 › the Calendar day grouping draws one card per day in date order, aligned and in proximity, at a phone and a desktop width (VO-17) (13.8s)

  55 passed (1.3m)
```

Command: `npx eslint tests/unit/wireframes.test.js tests/e2e/wireframes.spec.js` (exit code 0, no output)

### What the tests assert

- Group order, the Today marker, row counts, and the collapsed group in four states at both widths, in both themes.
- Top alignment of name and count, the 12 px text inset of chevron and count, and the 32 px header height (frame pixels).
- Proximity: a one-row day sits closer to its header than the next header; cards share the left edge.
- Due times only inside day groups, tasks without a time last; Overdue keeps "Yesterday 16:00".
- View options: Calendar day after Due date in All tasks and list views, Sort by enabled, and the info line text.
- Every state of All tasks and View options draws without errors, overflow, or classes the app does not know.
