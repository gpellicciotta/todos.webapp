# T0460 Walkthrough & Validation

## Walkthrough & Validation

### Summary of Changes
- Kept the `44 px` outer hit boxes of `.add-bar__mic`, `.entry__edit`, `.entry__remove`, `.info-line__reset`, and `.quick-log__close` transparent in every state and drew hover, active, pressed, and focus states on inset `::before` boxes with forced-colors outlines and thicker pressed borders.
- Scoped hovered/selected `.task-row` icon-button step-up to direct `> .icon-button` children so `.quick-log` controls never inherit a `44 px` outer fill, and switched tight row/cell controls (`.task-row > .icon-button`, `.stats-row__open`, `.stats-table__period`, `.list-item__more`, `.group-header__toggle`, `.list-row`) to `--focus-glow-inset`.
- Added `assertNoBorderOverlap` and `expectNoBorderOverlap` to [geometry.js](../../../../tests/e2e/geometry.js), unit tests to [geometry.test.js](../../../../tests/unit/geometry.test.js), and browser assertions across gallery, voice-input, and wireframe specs.
- Updated [visual-style-gallery.html](../../../../src/demo/visual-style-gallery.html), [visual-style-guide.md](../../../../docs/specs/visual-style-guide.md), [CHANGELOG.md](../../../../CHANGELOG.md), and precache version `2026-12-16.6`.

### Visual Verification (Before and After)
- 390 px light: [before-390-light.png](before-390-light.png) -> [after-390-light.png](after-390-light.png)
- 390 px dark: [before-390-dark.png](before-390-dark.png) -> [after-390-dark.png](after-390-dark.png)
- 1280 px light: [before-1280-light.png](before-1280-light.png) -> [after-1280-light.png](after-1280-light.png)
- 1280 px dark: [before-1280-dark.png](before-1280-dark.png) -> [after-1280-dark.png](after-1280-dark.png)

### Unit Tests
Command: `npx.cmd vitest run tests/unit/geometry.test.js tests/unit/tokens.test.js` (exit code: 0)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0460-keep-hover-active-pressed-and-focus-states-of

 ✓ tests/unit/geometry.test.js (10 tests) 24ms
 ✓ tests/unit/tokens.test.js (221 tests) 193ms

 Test Files  2 passed (2)
      Tests  231 passed (231)
   Start at  09:13:55
   Duration  494ms (tests 55%, transform 21%, import 14%, setup 6%, worker 4%)
```

### Affected Playwright Specs
Command: `npx.cmd playwright test gallery.spec voice-input wireframes` (exit code: 0)

```text
Running 103 tests using 2 workers

  ✓    2 [chromium] › tests\e2e\gallery.spec.js:63:5 › gallery renders cleanly at 390 px in the light theme (3.2s)
  ✓    1 [chromium] › tests\e2e\gallery.spec.js:63:5 › gallery renders cleanly at 390 px in the dark theme (3.1s)
  ✓    4 [chromium] › tests\e2e\gallery.spec.js:63:5 › gallery renders cleanly at 1440 px in the dark theme (2.8s)
  ✓    3 [chromium] › tests\e2e\gallery.spec.js:63:5 › gallery renders cleanly at 1440 px in the light theme (2.8s)
  ✓    5 [chromium] › tests\e2e\gallery.spec.js:108:1 › gallery follows the system theme when System is selected (1.4s)
  ✓    6 [chromium] › tests\e2e\voice-input.spec.js:93:1 › dictate, see the filter and the preview, then add by hand (1.5s)
  ✓   12 [chromium] › tests\e2e\voice-input.spec.js:231:3 › the microphone lines up with the field and the Add button at 390px (1.9s)
  ✓   13 [chromium] › tests\e2e\voice-input.spec.js:231:3 › the microphone lines up with the field and the Add button at 1280px (1.6s)
[... 94 lines omitted ...]
  ✓  103 [chromium] › tests\e2e\wireframes.spec.js:1464:1 › inset controls keep hover, active, pressed, and focus states clear of container borders on key screens (2.5s)

  103 passed (2.5m)
```

### Lint and Service Worker Checks
Command: `npm.cmd run lint` (exit code: 0)

```text
> todos-webapp@1.5.0-pre lint
> eslint .
```

Command: `npm.cmd run check:sw` (exit code: 0)

```text
> todos-webapp@1.5.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 187 precached files match VERSION 2026-12-16.6.
```
