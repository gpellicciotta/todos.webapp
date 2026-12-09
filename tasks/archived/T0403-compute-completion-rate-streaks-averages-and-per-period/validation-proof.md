# T0403 validation proof

## Failing run before stats.js existed
Command: `npx vitest run tests/unit/stats.test.js`

```
 FAIL  tests/unit/stats.test.js [ tests/unit/stats.test.js ]
Error: Cannot find module '../../src/js/core/stats.js' imported from .../tests/unit/stats.test.js
 Test Files  1 failed (1)
      Tests  no tests
```

## Full unit suite after the implementation
Command: `npx vitest run tests/unit`

```
 Test Files  90 passed (90)
      Tests  2546 passed (2546)
```

Command: `npx eslint src tests/unit/stats.test.js`: exit 0.
Command: `node scripts/check-sw-version.mjs --update`: wrote 180 hashes for VERSION 2026-12-07.14.

The first full run failed `modulepreload.test.js` because `index.html` lacked `js/core/stats.js`; adding the link fixed it.
