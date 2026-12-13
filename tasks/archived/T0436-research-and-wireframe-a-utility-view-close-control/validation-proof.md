## Walkthrough & Validation
Researched utility view exit patterns across Material Design 3, Apple HIG, NN/g, GitHub Primer, IBM Carbon, and Google Calendar.
Wireframed three top-bar options (Option A: `×` icon before Account; Option B: `× Close` secondary button before Account; Option C: leading `<` back icon before title) beside the current in-view `.utility-close` baseline on Settings, Help, Recycle bin, and Stats at 390 px and 1280 px in light and dark themes.
Recommended Option A pending owner approval and recorded all findings, measurements, and verified sources in [ui-design.md](../../../../docs/specs/ui-design.md).

### Screenshots
- Before (current in-view `.utility-close` baseline): [before-settings-light.png](before-settings-light.png)
- Option A — Top-bar `×` icon before Account (recommended): [after-option-a-settings-light.png](after-option-a-settings-light.png), [option-a-settings-dark.png](option-a-settings-dark.png), [option-a-bin-light.png](option-a-bin-light.png)
- Option B — Top-bar `× Close` secondary button before Account: [option-b-settings-light.png](option-b-settings-light.png), [option-b-bin-light.png](option-b-bin-light.png)
- Option C — Top-bar leading `<` back icon before title: [option-c-settings-light.png](option-c-settings-light.png), [option-c-stats-light.png](option-c-stats-light.png)

### Markdown Lint
Command: `lint-markdown check docs/specs/ui-design.md`
Exit code: `0`

```text
All 1 markdown files passed linting.
```

### Wireframe Unit Tests
Command: `npx vitest run tests/unit/wireframes.test.js`
Exit code: `0`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0436-research-and-wireframe-a-utility-view-close-control

 ✓ tests/unit/wireframes.test.js (17 tests) 105ms

 Test Files  1 passed (1)
      Tests  17 passed (17)
   Start at  02:44:29
   Duration  316ms (tests 69%, transform 10%, import 10%, setup 7%, worker 4%)
```

### Wireframe Browser Tests
Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; $env:E2E_PORT='18754'; npx playwright test tests/e2e/wireframes.spec.js`
Exit code: `0`

```text
Running 76 tests using 2 workers

  ✓   1 [chromium] › tests\e2e\wireframes.spec.js:76:5 › quick entry presents measure-specific fields and right-aligned Log (times, light) (1.8s)
[... 54 lines omitted ...]
  ✓  58 [chromium] › tests\e2e\wireframes.spec.js:704:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (3.4s)
  ✓  59 [chromium] › tests\e2e\wireframes.spec.js:704:3 › stats draws every state on a phone and a desktop, in light and dark (3.1s)
  ✓  61 [chromium] › tests\e2e\wireframes.spec.js:704:3 › help draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  60 [chromium] › tests\e2e\wireframes.spec.js:704:3 › settings draws every state on a phone and a desktop, in light and dark (3.4s)
  ✓  62 [chromium] › tests\e2e\wireframes.spec.js:704:3 › sync-log draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  63 [chromium] › tests\e2e\wireframes.spec.js:704:3 › connect draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  64 [chromium] › tests\e2e\wireframes.spec.js:704:3 › import draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  65 [chromium] › tests\e2e\wireframes.spec.js:704:3 › nav-rail draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  66 [chromium] › tests\e2e\wireframes.spec.js:739:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (785ms)
  ✓  67 [chromium] › tests\e2e\wireframes.spec.js:756:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (838ms)
  ✓  68 [chromium] › tests\e2e\wireframes.spec.js:772:1 › links and tabs inside a preview move between the screens, like the app (1.1s)
  ✓  70 [chromium] › tests\e2e\wireframes.spec.js:844:1 › the inbox fills the main column as a view of its own, which the bell opens (3.0s)
  ✓  69 [chromium] › tests\e2e\wireframes.spec.js:793:1 › the task editor header names the task beside Close in one line over its status, on every tab (5.6s)
  ✓  71 [chromium] › tests\e2e\wireframes.spec.js:892:1 › the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several (4.1s)
  ✓  72 [chromium] › tests\e2e\wireframes.spec.js:940:1 › Stats tiles, chart, table, and rows align at a phone and a desktop width (3.6s)
  ✓  73 [chromium] › tests\e2e\wireframes.spec.js:1006:1 › People with access rows are one compact row, aligned and in proximity, at a phone and a desktop width (SHR-9) (11.5s)
  ✓  75 [chromium] › tests\e2e\wireframes.spec.js:1149:1 › the Calendar day groups show due times, put tasks without a time last, and keep a gap between cards (VO-17) (1.1s)
  ✓  74 [chromium] › tests\e2e\wireframes.spec.js:1110:1 › the Calendar day grouping draws one card per day in date order, aligned and in proximity, at a phone and a desktop width (VO-17) (12.0s)
  ✓  76 [chromium] › tests\e2e\wireframes.spec.js:1177:1 › the view options offer Calendar day after Due date, keep Sort by on, and name the grouping on the info line (VO-9, VO-17) (1.1s)

  76 passed (1.7m)
```
