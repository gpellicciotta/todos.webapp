# Validation proof T0418

## Failing tests first (step 2)
```text
$ npx vitest run tests/unit/add-bar.test.js
      Tests  33 failed | 65 passed (98)
$ npx playwright test voice-input
  6 failed
  1 passed (19.9s)
```

## After implementation (step 4)
```text
$ npx vitest run
 Test Files  97 passed (97)
      Tests  2916 passed (2916)
$ npx playwright test
  668 passed (9.6m)
$ npx playwright test voice-input
  7 passed (7.1s)
$ npx eslint .
(no output, exit 0)
$ node scripts/check-sw-version.mjs
OK: 186 precached files match VERSION 2026-12-16.1.
```

## Visual (step 5)
Screenshots in screenshots/: before-{390,1280}.png (voice off), after-idle-*, after-listening-*, after-page-*.

## Manual
Real speech playback cannot be automated; the reviewer tries Chrome and a phone.
