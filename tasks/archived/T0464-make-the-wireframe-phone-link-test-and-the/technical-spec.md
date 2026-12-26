## Technical Specifications
- CI run 51967750079 reports a viewport ratio of 0.46987324953079224; Verdana gives 0.469873250851451 on Windows.
- A 3 s fade on the microphone fill reproduces the equal hover and resting fills.

### Declared Files
- tests/e2e/wireframes.spec.js
- tests/e2e/voice-input.spec.js

### Tests
- Unit: none (only end-to-end tests change).
- Integration: both tests pass as they are, and with Courier New or a 3 s fade injected.

Completion check: npx playwright test tests/e2e/wireframes.spec.js tests/e2e/voice-input.spec.js
Size estimate: 2 files, 20 lines
