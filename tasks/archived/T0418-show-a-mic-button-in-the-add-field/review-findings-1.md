---
task: T0418
round: 1
verdict: rejected
blocking: 2
reviewer: "@gemini"
reviewed_at: 2026-12-16T07:36:58Z
reviewed_commit: "b71fb560"
base_commit: "a507147"
branch: task/T0418-show-a-mic-button-in-the-add-field
session: antigravity-20261216-e43735
session_agent: antigravity
session_created_at: 2026-12-16T07:31:41Z
---
# Review Findings: Task T0418 (Round 1)

## Summary
The microphone toggle, styling, gallery specimens, accessibility attributes, error handling, documentation, and automated tests are well structured and pass all checks (`npx vitest run`: 97 files / 2916 tests; `npx playwright test voice-input`, `add-bar-lists`, `gallery-app`, `help`, `voice-settings`, `gallery.spec.js`; `npx eslint .`; `node scripts/check-sw-version.mjs`; `node src/vendor/design/bin/check.mjs`). Screenshots at 390 px and 1280 px confirm clean alignment and pressed-state inset.

However, two blocking runtime bugs remain in `src/js/views/add-bar.js` when a user interacts with the field while a real asynchronous Web Speech API session is still active.

## Defects
1. **[Blocking]** Adding a task or resetting the field while listening leaves the speech session active, so a trailing speech result refills the cleared field (`src/js/views/add-bar.js`, `add()` lines 529-551 and `setText()` lines 639-647; violates `VOI-11` / spec "Enter and the Add button behave as before").
   - With `interimResults = true`, browsers stream interim text into the field and keep listening during the trailing pause before emitting the final `onresult` and `onend`.
   - If the user sees their dictated text and presses **Enter** or clicks **Add** while listening, `add()` creates the task and calls `clear()`, leaving `session` active (`aria-pressed="true"`). When the engine then emits its final `onresult`, `session === started` is still true and `show()` writes the already-added task back into the cleared field and filters the view.
   - Similarly, calling `setText()` (e.g., resetting view options) while listening leaves `session` running with the old `started.base`, so the next `onresult` overwrites the reset.

2. **[Blocking]** Typing while listening calls `stopListening()` (`recognition.stop()`) instead of aborting immediately, allowing a trailing speech result to overwrite the user's typing and moving the caret (`src/js/views/add-bar.js`, `input` listener lines 558-560; contradicts the stated behavior and comment "so speech never overwrites typing").
   - `stopListening()` without `{ abort: true }` leaves `session = started` until `recognition.onend` fires asynchronously, and `SpeechRecognition.stop()` specifically asks the engine to finalize buffered audio and emit a final `onresult` before `onend`.
   - When that async `onresult` fires, `show()` overwrites what the user typed; when `onend` fires, `endSession(started, true)` runs `input.setSelectionRange(input.value.length, input.value.length)`, pulling the caret to the end while the user is editing.
   - The unit test (`tests/unit/add-bar.test.js`, lines 1096-1103) missed this because `FakeRecognition.stop()` invokes `this.end()` synchronously without firing a pending `onresult`.

## Process Gaps
- Minor formatting slip (non-blocking, ESLint-clean): `src/js/views/add-bar.js` line 633 has extra inline spaces in `return {    element, input,`.

## Required Rework
1. In `src/js/views/add-bar.js`, call `stopListening({ abort: true })`:
   - in the `input` listener (line 560), so typing immediately ends the session without letting a pending `onresult` overwrite typed text or `onend` move the caret;
   - in `add()` (once the submit guard passes) and in `setText()` (when clearing/updating the field), so submitting or resetting while listening ends the session and prevents any trailing `onresult` from refilling the field.
2. Add unit tests in `tests/unit/add-bar.test.js` using a recognition that does not end synchronously on `stop()` (or fires a trailing `onresult`/`onend` after `input`, `add`, and `setText`) to verify:
   - typing while listening aborts the session, ignores subsequent `onresult` events, and preserves the user's text and caret position;
   - submitting via Add / Enter while listening stops the session, resets the mic button to idle, and keeps the field empty even if a trailing `onresult` fires;
   - calling `setText()` while listening stops the session and ignores subsequent `onresult` events.
3. Re-run `npx vitest run tests/unit/add-bar.test.js`, `npx playwright test voice-input`, `npx eslint .`, and `node scripts/check-sw-version.mjs` (updating `scripts/sw-precache-hashes.json` for `js/views/add-bar.js`).
