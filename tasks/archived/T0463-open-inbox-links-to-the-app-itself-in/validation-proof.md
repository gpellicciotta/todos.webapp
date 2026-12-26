## Walkthrough & Validation
Red phase, before the implementation:
`npx vitest run tests/unit/inbox-ui.test.js tests/unit/invitation-view.test.js`, exit code 1
```text
[... other output omitted ...]
 FAIL  tests/unit/inbox-ui.test.js > inbox view > opens a link to a view of this app in the same tab, and any other address in a new one
AssertionError: expected 'http://localhost:3000/#/invitations/3…' to be '#/invitations/318?otp=a%2Bb' // Object.is equality
 FAIL  tests/unit/inbox-ui.test.js > broadcast banners > opens a banner link to a view of this app in the same tab
AssertionError: expected 'http://localhost:3000/#/lists' to be '#/lists' // Object.is equality
 FAIL  tests/unit/invitation-view.test.js > the invitation view > refreshes the inbox after Accept with the replies {}
 FAIL  tests/unit/invitation-view.test.js > the invitation view > refreshes the inbox after Deny with the replies {}
 FAIL  tests/unit/invitation-view.test.js > the invitation view > refreshes the inbox after Accept with the replies { accept: [Object] }
AssertionError: expected "vi.fn()" to be called 1 times, but got 0 times
 FAIL  tests/unit/invitation-view.test.js > the invitation view > refreshes the inbox when the invitation is closed already, and not after a failed answer
AssertionError: expected "vi.fn()" to be called 1 times, but got 0 times
      Tests  6 failed | 53 passed (59)
```

`npx playwright test tests/e2e/invitation.spec.js`, exit code 1
```text
[... other output omitted ...]
  1) [chromium] › tests\e2e\invitation.spec.js:120:1 › an invitation opens from the inbox in the same tab, and leaves the inbox once denied
    Error: expect(locator).toBeVisible() failed
  1 failed
  8 passed (25.0s)
```

Final runs:
`npx vitest run`, exit code 0
```text
[... other output omitted ...]
 Test Files  99 passed (99)
      Tests  2987 passed (2987)
   Duration  91.15s (tests 60%, environment 28%, import 9%, transform 3%, setup 1%, worker 1%)
```

`npx playwright test tests/e2e/invitation.spec.js tests/e2e/inbox.spec.js tests/e2e/utility-close.spec.js tests/e2e/connect.spec.js`, exit code 0
```text
[... other output omitted ...]
  45 passed (1.9m)
```

`npx eslint .`, exit code 0, no output.

`npm run check:sw`, exit code 0
```text
[... other output omitted ...]
OK: 188 precached files match VERSION 2026-12-26.4.
```

Captures of the inbox with an invitation, from a throwaway Playwright script with a mocked service.
The look is unchanged; the script printed the `target` of Open, and no console, page, or HTTP error.
```text
before 390 light target: _blank
before 390 dark target: _blank
before 1280 light target: _blank
before 1280 dark target: _blank
after 390 light target: null
after 390 dark target: null
after 1280 dark target: null
after 1280 light target: null
```

| Width | Theme | Before | After |
| :---- | :---- | :----- | :---- |
| 390   | light | [before](before-390-light.png) | [after](after-390-light.png) |
| 390   | dark  | [before](before-390-dark.png) | [after](after-390-dark.png) |
| 1280  | light | [before](before-1280-light.png) | [after](after-1280-light.png) |
| 1280  | dark  | [before](before-1280-dark.png) | [after](after-1280-dark.png) |
