## Technical Specifications

### Cause
The `quick entry presents` tests walked 10 states each, and the narrow phone test walked 4 widths.
Alone they took 11 to 13 seconds, which left too little margin under the 30 second limit.

### Change
One test per state and theme (20 tests), and one per phone width (4 tests). Assertions stay unchanged.

### Declared Files
- tests/e2e/wireframes.spec.js

### Tests
- Unit test: none (the change only restructures browser tests)
- Integration: the entry form tests pass with `--timeout 6000`, a fifth of the real limit, and under 8 workers.

Completion check: `npx playwright test wireframes.spec.js -g "quick entry presents|entry form" --timeout 6000`

Size estimate: 1 files, 33 lines
