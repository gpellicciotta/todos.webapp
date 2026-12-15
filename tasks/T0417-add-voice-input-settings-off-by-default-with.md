---
id: T0417
owner: "@gemini"
session: antigravity-20261215-d42b7f
needs: []
branch: task/T0417-add-voice-input-settings-off-by-default-with
worktree: .plan/work/T0417-add-voice-input-settings-off-by-default-with
status: completed
started_at: "2026-12-15T07:49:08Z"
ended_at: "2026-12-15T23:41:29Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 1913.5, input: 1190500, output: 130653, cache_read: 46782569}
review_status: approved
review_round: 3
review_requested_at: "2026-12-15T23:09:53Z"
work_duration: 1913.5
reviewed_by: "@gpellicciotta"
completion-commit: a5071477c8213158c34af91170249714995f30e8
---
# T0417: Add voice input settings, off by default, with a language choice and availability detection

## Goals
Let users turn voice input on and pick its language in Settings.
Report whether this device can use voice input now, and why not.
This task adds no microphone button.

## Task Execution Steps
- [x] **[Implement]** Write failing unit and Playwright tests from the technical spec.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Add the device preferences and the availability module.
- [x] **[Implement]** Add the Voice input section to Settings.
- [x] **[Verify]**    Run unit tests, Playwright tests, lint, and the service worker check.
- [x] **[Doc]**       Add Voice Input requirements, a Help entry, and a CHANGELOG entry.
- [x] **[Implement]** Write a failing wireframe test for the Voice input Settings section.
- [x] **[Implement]** Add the Voice input section and its states to ui-wireframes.html.
- [x] **[Visual]**    Capture 390 and 1280 px light and dark screenshots; build the local review page.
- [x] **[Implement]** Write failing tests for the add bar microphone wireframe states.
- [x] **[Implement]** Draw the mic idle, listening, and result states in ui-wireframes.html.
- [x] **[Doc]**       Specify VOI-9 to VOI-12; add the new states to the review page.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-09] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-09] **[Review]**
  Review raised from agent to human.

- [2026-12-15] **[Implement]**
  Added voice.js availability, device voice preferences, and the Voice input Settings section after Reminders.

- [2026-12-15] **[Decided]**
  Kept both keys out of SYNCED_SETTINGS; a stored-on switch stays enabled so it can turn off when unsupported.

- [2026-12-15] **[Doc]**
  Added VOI requirements, Settings spec bullet, FAQ entry, and CHANGELOG bullet; undeclared file docs/specs/ui-design.md also touched.

- [2026-12-15] **[Verify]**
  Size note: undeclared ui-design.md and its 10 lines pushed the task past the typical line; the pieces cannot merge apart.

- [2026-12-15] **[Verify]**
  Recorded task outcomes.
  - Files touched: 10.
  - Lines touched: 420.
  - Reopenings: 0.

- [2026-12-15] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-15] **[Review]**
  Round 1 rejected by @gpellicciotta: Add the Voice input section to ui-wireframes.html and capture screenshots for human review.
  - Update docs/design/ui-wireframes.html with the Voice input Settings section.
  - Capture 390 and 1280 px light and dark screenshots and link them.
  - Prepare a local side-by-side UI review page per ui-guidelines.

- [2026-12-15] **[Visual]**
  Captured Voice input screenshots at 390 and 1280 px, light and dark, app and wireframe.
  - App, unsupported, 390 dark: T0417-add-voice-input-settings-off-by-default-with/review/img/app-unsupported-390-dark.png.
  - Wireframe, on, desktop, light: T0417-add-voice-input-settings-off-by-default-with/review/img/wf-on-voice-desktop-light.png.

- [2026-12-15] **[Visual]**
  Built the local side-by-side review page; it and its 42 screenshots stay out of version control.
  - Open T0417-add-voice-input-settings-off-by-default-with/review/index.html as a file.

- [2026-12-15] **[Implement]**
  Added the Voice input block and three states to ui-wireframes.html, with a wireframe geometry test.

- [2026-12-15] **[Verify]**
  Wireframe suite passes (84 tests) and eslint is clean after the caption fix; no new app code changed.

- [2026-12-15] **[Visual]**
  Before: Settings wireframe went from Reminders to the digest ([phone](T0417-add-voice-input-settings-off-by-default-with/before-wireframe-settings-phone.png), [desktop](T0417-add-voice-input-settings-off-by-default-with/before-wireframe-settings-desktop.png)).

- [2026-12-15] **[Visual]**
  After: Voice input sits between them ([phone](T0417-add-voice-input-settings-off-by-default-with/after-wireframe-settings-phone.png), [desktop](T0417-add-voice-input-settings-off-by-default-with/after-wireframe-settings-desktop.png), [app](T0417-add-voice-input-settings-off-by-default-with/after-app-voice-390-light.png)).

- [2026-12-15] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-16] **[Review]**
  Round 2 rejected by @gpellicciotta: Also wireframe how the search and add bar looks when voice input is enabled.
  - Add voice-enabled idle and listening states for the search and add bar in ui-wireframes.html.
  - Show the trailing microphone toggle button inside the field matching T0418.
  - Include the new search and add bar wireframe states in the local UI review page.

- [2026-12-16] **[Visual]**
  Before: the add bar had no microphone ([phone](T0417-add-voice-input-settings-off-by-default-with/before-wireframe-addbar-phone.png), [desktop](T0417-add-voice-input-settings-off-by-default-with/before-wireframe-addbar-desktop.png)).

- [2026-12-16] **[Visual]**
  After: the microphone toggle idle on desktop and listening on a phone ([desktop](T0417-add-voice-input-settings-off-by-default-with/after-wireframe-addbar-idle-desktop.png), [phone](T0417-add-voice-input-settings-off-by-default-with/after-wireframe-addbar-listening-phone.png)). The review page shows all states.

- [2026-12-16] **[Implement]**
  Drew mic-idle, mic-listening, and mic-result in All tasks, with proposal-only VOICE_CSS and a scale-aware geometry test.

- [2026-12-16] **[Doc]**
  Added VOI-9 to VOI-12 to requirements, ui-design, and CHANGELOG; the review page now holds M-1 to M-3.

- [2026-12-16] **[Decided]**
  Listening shows as a pressed toggle with no status text; screen readers hear the polite announcement T0418 adds.

- [2026-12-16] **[Review]**
  Round 3 requested (mode: human).

- [2026-12-16] **[Review]**
  Round 3 approved by @gpellicciotta.

- [2026-12-16] **[Complete]**
  Task completed successfully.

