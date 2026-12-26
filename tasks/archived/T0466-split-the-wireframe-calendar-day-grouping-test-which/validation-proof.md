## Walkthrough & Validation
Before: the v1.6.0 release checks stopped on this test (exit 1); run nearly alone it took 25.2 s.
```text
1) [chromium] tests/e2e/wireframes.spec.js:1285:1
Test timeout of 30000ms exceeded.
1 failed
685 passed (28.0m)
```
After: `npx playwright test tests/e2e/wireframes.spec.js -g "draws one card per day"` (all passed; test names shortened)
```text
ok 1 (VO-17, calendar-day, light) (5.4s)
ok 2 (VO-17, calendar-collapsed, light) (5.5s)
ok 4 (VO-17, calendar-empty, light) (2.3s)
ok 3 (VO-17, calendar-past, light) (5.9s)
ok 5 (VO-17, calendar-day, dark) (5.2s)
ok 6 (VO-17, calendar-collapsed, dark) (4.7s)
ok 7 (VO-17, calendar-past, dark) (4.6s)
ok 8 (VO-17, calendar-empty, dark) (1.8s)
8 passed (22.0s)
```
`npx eslint tests/e2e/wireframes.spec.js` (exit 0) printed nothing.
