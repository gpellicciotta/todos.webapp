## Walkthrough & Validation
- support.webapp T0313 fixed `tooltip.js` upstream; failing-first e2e tests reproduced this InvalidStateError there.
- support.webapp 0.6.1 is released and vendored here from a `git -c core.autocrlf=false archive v0.6.1` export.
- The Stats actions and task editor More menu tests no longer filter the popover error out.

### Vendored design check
```text
> node src/vendor/design/bin/check.mjs
integrity: PASS
conformance: PASS
src/css/views.css: fixed or sticky position outside shell
src/css/views.css: fixed or sticky position outside shell
exit code 0
```

### Service worker, unit tests
```text
> node scripts/check-sw-version.mjs
OK: 183 precached files match VERSION 2026-12-11.10.
> npm test
 Test Files  95 passed (95)
      Tests  2746 passed (2746)
exit code 0
```

### Full browser suite
```text
> $env:PW_WORKERS='2'; npx playwright test --reporter=line
[564/607] [chromium] › tests\e2e\wireframes.spec.js:671:1 › the view options wireframe draws a curly brace from Completed, Failed, and Cancelled to Finished today only (TV-14)
  607 passed (13.1m)
exit code 0
```
