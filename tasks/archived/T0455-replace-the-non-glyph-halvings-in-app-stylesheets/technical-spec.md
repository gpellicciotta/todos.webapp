## Technical Specifications

### Scope
- The bare-number decision lets only the glyph inset halve: `(var(--target-min) - var(--icon-md)) / 2` or its negative.
- Nine other halvings in the app stylesheets escaped the check, because it only matched `var(--x) / 2`.
- Move each into a named token in `src/css/tokens.css`, which may compute values, as `--size-skeleton-area` does.
- Widen the check to any `) / n`, `) * n`, or `n * (`, minus the two glyph inset forms.
- Computed values stay the same; no visual change.

### Tokens
Each target offset is `(box - target) / 2`; each target inset is `(target - box) / 2`.

| Token                     | Value                                                                  | Used by                                          |
| :------------------------ | :--------------------------------------------------------------------- | :----------------------------------------------- |
| `--target-offset-line`    | `calc((1em * var(--leading-normal) - var(--target-min)) / 2)`          | entry and history edit buttons, entry remove     |
| `--target-offset-row`     | `calc((var(--row-height) - var(--border-width) - var(--target-min)) / 2)` | task row icon buttons                         |
| `--target-offset-space-6` | `calc((var(--space-6) - var(--target-min)) / 2)`                       | the editor's chip remove hit area                |
| `--target-offset-icon-sm` | `calc((var(--icon-sm) - var(--target-min)) / 2)`                       | the food row link hit area                       |
| `--target-inset-space-6`  | `calc((var(--target-min) - var(--space-6)) / 2)`                       | the skeleton dot and lines                       |
| `--target-inset-heading`  | `calc((var(--target-min) - var(--text-lg) * var(--leading-normal)) / 2)` | the task editor heading                       |

`--target-offset-line` keeps `1em`; an unregistered custom property resolves it on the element that uses it.

### Declared Files
- src/css/tokens.css
- src/css/app-components.css
- src/css/app-chrome.css
- src/css/views.css
- tests/unit/tokens.test.js
- docs/specs/visual-style-guide.md

Size estimate: 6 files, 60 lines

### Tests
- Unit: `scalesByBareNumber` flags `(a - b) / 2`, `var(--x) * 2`, `2 * (a)`, `* 0.5`, and `-1 * var(--x)`.
- Unit: it allows both glyph inset forms, `grid-row: 1 / span 2`, and `repeat(2, 1fr) / auto`.
- Unit: the per-sheet checks fail on the nine current halvings, then pass with the tokens.
- Integration: the task editor, foods, quick log, sharing, shell, and wireframes browser specs still pass.

Completion check: `npx vitest run tests/unit/tokens.test.js` and `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/foods.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/sharing.spec.js tests/e2e/shell.spec.js tests/e2e/wireframes.spec.js`
