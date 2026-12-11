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
