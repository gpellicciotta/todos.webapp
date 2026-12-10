## Walkthrough & Validation

### Changes
- The shell holds a new view, its add bar, and its actions button out of sight until the screen's `idle()` resolves.
- A spinner shows at the top center of the main column after 300 ms.
- Another route replaces a waiting view at once; its saved scroll position stays.
- Recycle bin, Stats, Inbox, Settings, and the Sync log each report when their first data shows.
- The sidebar and start-up maintenance wait at most 300 ms for the first view.

### Screenshots (slow reads)

| View              | Before                                | After                               |
| :---------------- | :------------------------------------ | :---------------------------------- |
| Recycle bin, 390  | [before](before-loading-bin-390.png)    | [after](after-loading-bin-390.png)    |
| Recycle bin, 1280 | [before](before-loading-bin-1280.png)   | [after](after-loading-bin-1280.png)   |
| Stats, 390        | [before](before-loading-stats-390.png)  | [after](after-loading-stats-390.png)  |
| Stats, 1280       | [before](before-loading-stats-1280.png) | [after](after-loading-stats-1280.png) |

### New tests failing before the implementation
`npx vitest run tests/unit/{layout,stats,recycle-bin,inbox-ui,router,settings,sync-log-view}.test.js` (exit 1, summary lines):

```text
 Test Files  7 failed (7)
      Tests  13 failed | 288 passed (301)
```

`npx playwright test tests/e2e/shell.spec.js -g "loading"` (non-zero exit, summary lines):

```text
  3 failed
    [chromium] › tests\e2e\shell.spec.js:886:3 › Recycle bin and Stats stay blank with a loading indicator until their data is ready, at 390 px
    [chromium] › tests\e2e\shell.spec.js:886:3 › Recycle bin and Stats stay blank with a loading indicator until their data is ready, at 1280 px
    [chromium] › tests\e2e\shell.spec.js:939:1 › another route replaces a view that is still loading, and its indicator
```

### Slow-server browser scenario
`npx playwright test tests/e2e/shell.spec.js -g "loading"` (exit 0):

```text
Running 3 tests using 2 workers

  ✓  1 [chromium] › tests\e2e\shell.spec.js:886:3 › Recycle bin and Stats stay blank with a loading indicator until their data is ready, at 390 px (2.4s)
  ✓  2 [chromium] › tests\e2e\shell.spec.js:886:3 › Recycle bin and Stats stay blank with a loading indicator until their data is ready, at 1280 px (2.5s)
  ✓  3 [chromium] › tests\e2e\shell.spec.js:943:1 › another route replaces a view that is still loading, and its indicator (1.1s)

  3 passed (4.8s)
```

### Full suites
`npx playwright test` (all end-to-end specs, summary line; no failed or flaky line):

```text
  573 passed (9.0m)
```

`npx vitest run` (exit 0, summary lines):

```text
 Test Files  93 passed (93)
      Tests  2715 passed (2715)
```

`npx eslint .` and `node scripts/check-sw-version.mjs`:

```text
eslint exit 0
OK: 183 precached files match VERSION 2026-12-11.2.
check-sw exit 0
```
