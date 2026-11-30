## Walkthrough & Validation

`npx vitest run tests/unit/sync-log-view.test.js` (exit 1)
```text
 ❯ tests/unit/sync-log-view.test.js (12 tests | 1 failed) 159ms
   ❯ the Sync log screen (11)
     × heads an empty log with sync state, last sync and an action 31ms

 FAIL  tests/unit/sync-log-view.test.js > the Sync log screen > heads an empty log with sync state, last sync and an action
TypeError: Cannot read properties of null (reading 'getAttribute')
 ❯ tests/unit/sync-log-view.test.js:53:19
```

`npx playwright test tests/e2e/shell.spec.js -g 'desktop add bar'` (exit 1)
```text
    Error: expect(received).toBeGreaterThanOrEqual(expected)

    Expected: >= 255
    Received:    0
```
