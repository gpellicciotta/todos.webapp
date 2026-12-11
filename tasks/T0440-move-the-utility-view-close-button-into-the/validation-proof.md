## Walkthrough & Validation

### Failing tests before the implementation
`$env:E2E_PORT = '8794'; npx playwright test tests/e2e/utility-close.spec.js --reporter=line | Select-String ...` (exit 1, filtered lines):

```text
  1) [chromium] › tests\e2e\utility-close.spec.js:142:5 › 390 px › every utility view closes from the top bar, right
before the account button
    Error: settings 390px
    expect(locator).toBeVisible() failed
    Error: element(s) not found
  2) [chromium] › tests\e2e\utility-close.spec.js:162:5 › 390 px › the close button returns by pointer and keyboard,
and joins the top bar tab order
    Error: locator.click: Test timeout of 30000ms exceeded.
  3) [chromium] › tests\e2e\utility-close.spec.js:189:5 › 390 px › the close button stays in sight while the view
scrolls
    Error: locator.boundingBox: Test timeout of 30000ms exceeded.
  4) [chromium] › tests\e2e\utility-close.spec.js:204:5 › 390 px › a connected inbox and a full recycle bin fit the
bell, actions, close, and account buttons
    Error: inbox 390px
    expect(locator).toBeVisible() failed
[... 20 lines omitted: the same four failures at 1280 px and the 360 px Recycle bin test ...]
  9 failed
```

The two passing tests were `primary views show no close button`, true before and after.

### New spec after the implementation
`npx playwright test tests/e2e/utility-close.spec.js --reporter=line` (exit 0):

```text
  11 passed (10.5s)
```

### Unit tests, lint, and service worker check
`npx vitest run` (exit 0), `npx eslint .` (exit 0), `node scripts/check-sw-version.mjs` (exit 0):

```text
 Test Files  94 passed (94)
      Tests  2738 passed (2738)
eslint exit 0
OK: 183 precached files match VERSION 2026-12-11.6.
exit 0
```

### Full Playwright suite
`$env:E2E_PORT = '8794'; $env:PW_WORKERS = '4'; npx playwright test --reporter=line` (exit 0):

```text
[516/605] [chromium] › tests\e2e\utility-close.spec.js:157:5 › 390 px › every utility view closes from the top bar,
right before the account button
[526/605] [chromium] › tests\e2e\utility-close.spec.js:232:1 › at 360 px the connected Recycle bin top bar fits the
bell, actions, close, and account buttons
[561/605] [chromium] › tests\e2e\wireframes.spec.js:646:1 › utility views close from the top bar, right before the
account button
[605/605] [chromium] › tests\e2e\wireframes.spec.js:1326:1 › loading skeletons hold still under reduced motion (T0433)
  605 passed (8.7m)
```

Geometry (`geometry.js` `assertCenterAligned`, `expectTopAligned`) runs at 360, 390, and 1280 px in `utility-close.spec.js`.

### Screenshots
Before (in-view close row) and after (top bar close), light theme, local mode:

- [Settings 390 before](before-settings-390.png), [after](after-settings-390.png)
- [Settings 1280 before](before-settings-1280.png), [after](after-settings-1280.png)
- [Recycle bin 390 before](before-bin-390.png), [after](after-bin-390.png)
- [Recycle bin 1280 before](before-bin-1280.png), [after](after-bin-1280.png)
