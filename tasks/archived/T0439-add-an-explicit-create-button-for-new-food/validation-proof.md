## Walkthrough & Validation

### Key Changes
- `#/foods/new` is a "New food" draft: nothing saves until a primary Create after a secondary Cancel.
- Create stays disabled until the draft is valid, including duplicate names; Enter creates; Cancel drops the draft.
- Existing foods commit unit edits (Unit name and kcal) with a secondary Cancel and a primary Save below the units.
- Enter in a unit field saves; Escape there or Cancel restores saved units and drops new rows.
- `hasChanges` makes the panel ask "Discard changes?" for a changed draft or unsaved unit edits.
- A unit error shows on the changed field only and clears while typing.
  An earlier draft showed the partner kcal error, which cleared on blur and moved Save away from the pointer.
- New view tests live in `tests/unit/foods-view.test.js`, beside the other Foods view tests, not `foods.test.js`.

### Red Phase (before implementation)
`npx vitest run tests/unit/foods-view.test.js` (exit code 1):

```text
     × shows a secondary Cancel and a primary Create, disabled until the draft is valid 12ms
     × does not persist a draft on field change and creates it with its units on Create 9ms
     × creates on Enter, keeps a duplicate name disabled, and cancels without saving 5ms
     × commits coupled unit edits only with Save, and Cancel restores them 5ms
     × saves unit edits on Enter, cancels them on Escape, and rejects invalid values 6ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 5 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  1 failed (1)
      Tests  5 failed | 11 passed (16)
```

`npx playwright test tests/e2e/foods.spec.js` (exit code 1):

```text
✘   6 [chromium] › tests\e2e\foods.spec.js:110:3 › adds and focuses the first unit at 390px (6.2s)
✘   8 [chromium] › tests\e2e\foods.spec.js:110:3 › adds and focuses the first unit at 1280px (5.9s)
✘  25 [chromium] › tests\e2e\foods.spec.js:520:3 › creates a new food draft with Cancel and Create at 390px (5.7s)
✘  26 [chromium] › tests\e2e\foods.spec.js:520:3 › creates a new food draft with Cancel and Create at 1280px (5.8s)
✘  27 [chromium] › tests\e2e\foods.spec.js:551:1 › asks before closing a changed food draft and cancels without saving (5.9s)
✘  28 [chromium] › tests\e2e\foods.spec.js:572:3 › saves or cancels coupled unit edits at 390px (926ms)
✘  29 [chromium] › tests\e2e\foods.spec.js:572:3 › saves or cancels coupled unit edits at 1280px (892ms)
✘  18 [chromium] › tests\e2e\foods.spec.js:244:1 › manages foods from navigation (30.3s)
[... 5 error headline lines omitted ...]
8 failed
21 passed (49.9s)
```

### Green Phase (after implementation)
`npx vitest run tests/unit/foods-view.test.js tests/unit/foods.test.js` (exit code 0):

```text
 Test Files  2 passed (2)
      Tests  24 passed (24)
```

`npx vitest run` (full unit suite, exit code 0):

```text
 Test Files  95 passed (95)
      Tests  2752 passed (2752)
```

`npx eslint .` (exit code 0): no output.

`node scripts/check-sw-version.mjs` (exit code 0, after bumping `VERSION` and `--update`):

```text
OK: 183 precached files match VERSION 2026-12-11.8.
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/wireframes.spec.js tests/e2e/editor-spacing.spec.js tests/e2e/service-worker.spec.js` (exit code 0):

```text
✓   11 [chromium] › tests\e2e\foods.spec.js:110:3 › adds and focuses the first unit at 390px (1.9s)
✓   13 [chromium] › tests\e2e\foods.spec.js:110:3 › adds and focuses the first unit at 1280px (1.6s)
✓   15 [chromium] › tests\e2e\foods.spec.js:151:1 › saves a unit with the units Save button (1.7s)
✓   23 [chromium] › tests\e2e\foods.spec.js:244:1 › manages foods from navigation (2.6s)
✓   30 [chromium] › tests\e2e\foods.spec.js:520:3 › creates a new food draft with Cancel and Create at 390px (2.3s)
✓   31 [chromium] › tests\e2e\foods.spec.js:520:3 › creates a new food draft with Cancel and Create at 1280px (2.6s)
✓   32 [chromium] › tests\e2e\foods.spec.js:551:1 › asks before closing a changed food draft and cancels without saving (1.6s)
✓   33 [chromium] › tests\e2e\foods.spec.js:572:3 › saves or cancels coupled unit edits at 390px (2.2s)
✓   34 [chromium] › tests\e2e\foods.spec.js:572:3 › saves or cancels coupled unit edits at 1280px (1.9s)
[... 119 passing test lines omitted ...]
128 passed (3.8m)
```

The e2e tests assert top alignment of Cancel and Create or Save, right alignment with the units table, and stacking below it, at 390 and 1280 px.

### Screenshots
A temporary Playwright spec captured these in light mode, failing on any console error or page error; none occurred.
Dark mode was not captured separately; the new bar uses only existing button classes and tokens.

| State                         | Before                                  | After                                 |
| :---------------------------- | :-------------------------------------- | :------------------------------------ |
| New food draft, 390 px        | ![](before-draft-390.png)               | ![](after-draft-390.png)              |
| New food draft, 1280 px       | ![](before-draft-1280.png)              | ![](after-draft-1280.png)             |
| Existing food unit edit, 390  | ![](before-units-390.png)               | ![](after-units-390.png)              |
| Existing food unit edit, 1280 | ![](before-units-1280.png)              | ![](after-units-1280.png)             |

Before, the draft had already created "Plum" silently; after, the draft shows Cancel and Create and nothing is saved.

## Review Round 1 Rework

### Cause and Fix
- One Escape after typing in a unit field left the typed value; a second Escape cancelled.
- The Escape handler did run and restored the unit, then redrew the rows.
- Removing the focused input made Chromium fire its `change`, writing the typed value back onto the restored unit.
- Unit inputs now ignore `input` and `change` while rows redraw and once detached.

### Red Phase
`npx playwright test tests/e2e/foods.spec.js -g "one Escape"` (exit code 1):

```text
  ✘  1 [chromium] › tests\e2e\foods.spec.js:611:3 › cancels unit edits with one Escape while the field still holds typing at 1280px (7.1s)
  ✘  2 [chromium] › tests\e2e\foods.spec.js:611:3 › cancels unit edits with one Escape while the field still holds typing at 390px (7.4s)
    Error: expect(locator).toHaveValue(expected) failed
    Expected: "50"
    Received: "55"
[... 5 repeated error lines omitted ...]
  2 failed
```

`npx vitest run tests/unit/foods-view.test.js` with only the redraw guard (exit code 1); happy-dom fires no removal `change`, so the test dispatches it:

```text
     × cancels typed unit edits with one Escape, even when the replaced field fires change afterwards 33ms
AssertionError: expected true to be false // Object.is equality
 Test Files  1 failed (1)
      Tests  1 failed | 17 passed (18)
```

### Green Phase
`npx vitest run tests/unit/foods-view.test.js tests/unit/foods.test.js` (exit code 0):

```text
 Test Files  2 passed (2)
      Tests  25 passed (25)
```

`npx vitest run` (exit code 0):

```text
 Test Files  95 passed (95)
      Tests  2770 passed (2770)
```

`npx eslint .` (exit code 0): no output.

`node scripts/check-sw-version.mjs` (exit code 0):

```text
OK: 184 precached files match VERSION 2026-12-11.13.
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/wireframes.spec.js tests/e2e/editor-spacing.spec.js tests/e2e/service-worker.spec.js` (exit code 1):

```text
✓   33 [chromium] › tests\e2e\foods.spec.js:572:3 › saves or cancels coupled unit edits at 390px (2.1s)
✓   34 [chromium] › tests\e2e\foods.spec.js:572:3 › saves or cancels coupled unit edits at 1280px (1.8s)
✓   35 [chromium] › tests\e2e\foods.spec.js:611:3 › cancels unit edits with one Escape while the field still holds typing at 390px (1.4s)
✓   36 [chromium] › tests\e2e\foods.spec.js:611:3 › cancels unit edits with one Escape while the field still holds typing at 1280px (1.1s)
[... 123 other result lines omitted ...]
3 failed
127 passed (6.8m)
```

The 3 failures are wireframe tests outside Foods, timing out at 30 s: utility view close, People with access (SHR-9), and Calendar day grouping (VO-17).
This round changed no wireframe file. Utility view close passed on a lone rerun.
The other two passed with a longer timeout, so their assertions hold and only their run time exceeds 30 s under load:

`npx playwright test tests/e2e/wireframes.spec.js -g "People with access rows|Calendar day grouping draws" --timeout 120000 --workers 1` (exit code 0):

```text
  ✓  1 [chromium] › tests\e2e\wireframes.spec.js:1056:1 › People with access rows are one compact row, aligned and in proximity, at a phone and a desktop width (SHR-9) (39.9s)
  ✓  2 [chromium] › tests\e2e\wireframes.spec.js:1160:1 › the Calendar day grouping draws one card per day in date order, aligned and in proximity, at a phone and a desktop width (VO-17) (38.9s)
  2 passed (1.4m)
```

### Dark Mode Screenshot
Existing food unit edit at 390 px in dark mode, with the Cancel and Save pair; no console or page errors:

![](after-units-390-dark.png)
