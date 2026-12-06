## Walkthrough & Validation

### Summary of Changes
- Updated `STRINGS.pushOn` in `src/js/views/settings.js` from `up to 4 hours before they are due` to `up to 1 hour before they are due`.
- Bumped `VERSION` in `src/service-worker.js` to `2026-12-06.14` and regenerated `scripts/sw-precache-hashes.json` with `node scripts/check-sw-version.mjs --update`.
- Added an end-to-end test in `tests/e2e/reminders.spec.js` verifying the 1-hour closed-app reminder hint in Settings while connected.
- Updated matching closed-app reminder lag wording in `docs/design/ui-wireframes.html`, `docs/tutorial/faq.md`, `docs/specs/ui-design.md`, `docs/requirements.md`, and `CHANGELOG.md`.

### Visual Verification
Before and after captures of Settings -> Reminders (connected, push active) at 1280 px light and 390 px dark, with HTTP 200 and zero console/page/network errors:
- Before (light, 1280 px): [before-light-1280.png](before-light-1280.png)
- After (light, 1280 px): [after-light-1280.png](after-light-1280.png)
- Before (dark, 390 px): [before-dark-390.png](before-dark-390.png)
- After (dark, 390 px): [after-dark-390.png](after-dark-390.png)

### Red-Phase Verification (Before Implementation)
Command: `$env:NO_PROXY = '127.0.0.1,localhost'; $env:no_proxy = '127.0.0.1,localhost'; npx playwright test tests/e2e/reminders.spec.js -g "shows the 1-hour"`
Exit code: `1`

```text
Running 1 test using 1 worker

  x  1 [chromium] › tests\e2e\reminders.spec.js:128:1 › shows the 1-hour closed-app reminder hint in Settings while connected (6.0s)


  1) [chromium] › tests\e2e\reminders.spec.js:128:1 › shows the 1-hour closed-app reminder hint in Settings while connected 

    Error: expect(locator).toHaveText(expected) failed

    Locator:  locator('[data-reminders="push"]')
    Expected: "While you are connected, reminders also arrive on this device with ToDo's closed, up to 1 hour before they are due."
    Received: "While you are connected, reminders also arrive on this device with ToDo's closed, up to 4 hours before they are due."
    Timeout:  5000ms
[... 21 lines omitted ...]
  1 failed
    [chromium] › tests\e2e\reminders.spec.js:128:1 › shows the 1-hour closed-app reminder hint in Settings while connected 
```

### Final Verification (After All Changes)
Command: `npx vitest run`
Exit code: `0`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0393-change-the-settings-hint-about-closed-app-reminders


 Test Files  88 passed (88)
      Tests  2484 passed (2484)
   Start at  23:10:48
   Duration  31.75s (tests 47%, environment 36%, import 9%, transform 2%, worker 1%, setup 1%)

    Isolate  88 workers spawned · ~1.28s startup each (spawn + environment, per file)
             at least ~14.82s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `$env:NO_PROXY = '127.0.0.1,localhost'; $env:no_proxy = '127.0.0.1,localhost'; npx playwright test tests/e2e/reminders.spec.js`
Exit code: `0`

```text
Running 4 tests using 4 workers

  ok 4 [chromium] › tests\e2e\reminders.spec.js:119:1 › a denied permission leaves the switch off and says why (2.9s)
  ok 3 [chromium] › tests\e2e\reminders.spec.js:107:3 › pushed reminders › shows a pushed reminder with the tag of the local one, and a summary for several (3.8s)
  ok 2 [chromium] › tests\e2e\reminders.spec.js:128:1 › shows the 1-hour closed-app reminder hint in Settings while connected (4.3s)
  ok 1 [chromium] › tests\e2e\reminders.spec.js:37:1 › a task due in one minute notifies once, and the click opens its editor (4.8s)

  4 passed (17.4s)
```

Command: `npm run lint`
Exit code: `0`

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm run check:sw`
Exit code: `0`

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-06.14.
```
