---
id: T0419
owner: "@gemini"
session: antigravity-20261216-9d9bf2
needs: []
branch: task/T0419-add-an-on-device-only-voice-option-that
worktree: .plan/work/T0419-add-an-on-device-only-voice-option-that
status: completed
started_at: "2026-12-16T08:01:13Z"
ended_at: "2026-12-16T08:15:54Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 704.7, input: 285786, output: 54527, cache_read: 9902243}
  review: {turns: 1, duration_s: 155.1, input: 75567, output: 8671, cache_read: 816068}
review_status: approved
review_round: 1
review_requested_at: "2026-12-16T08:13:08Z"
reviewed_by: "@gemini"
review_session: antigravity-20261216-dd5379
work_duration: 879.8
completion-commit: 859170e5c9beeca8afbdc849298bc9364619475d
---
# T0419: Add an on-device only voice option that downloads the language pack

## Goals
Let users require speech recognition on the device, so audio never leaves it.
Offer the language pack download where the browser supports it.

## Task Execution Steps
- [x] **[Read]**      Check current MDN support for processLocally, available(), and install().
- [x] **[Implement]** Write failing unit and Playwright tests from the technical spec.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Add the option, the download button, and on-device availability.
- [x] **[Verify]**    Run unit tests, Playwright tests, lint, and the service worker check.
- [x] **[Doc]**       Update requirements, Help, and CHANGELOG.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-09] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-09] **[Review]**
  Review raised from agent to human.

- [2026-12-16] **[Review]**
  Review lowered from human to agent by @gpellicciotta: Agent review suffices.

- [2026-12-16] **[Preview]**
  Preview raised from none to agent by @gpellicciotta: Agent preview suffices.

- [2026-12-16] **[Preview]**
  Preview lowered from agent to none by @gpellicciotta: No preview needed.

- [2026-12-16] **[Read]**
  Verified MDN Web Speech on-device APIs: processLocally (Chrome 139+), available({ langs, processLocally: true }) returning four states, and install({ langs, processLocally: true }) returning Promise<boolean>.

- [2026-12-16] **[Verify]**
  Confirmed red phase before implementation: 19 new unit tests and 3 new Playwright tests failed.

- [2026-12-16] **[Implement]**
  Added todos.voice.on-device preference, on-device availability and install helpers, Settings switch and pack UI, and add-bar processLocally support.

- [2026-12-16] **[Verify]**
  All checks green after final edit: 2956 unit tests, 18 Playwright voice tests, ESLint, and service worker precache check.
  - Files touched: 11.
  - Lines touched: 761.
  - Reopenings: 0.

- [2026-12-16] **[Visual]**
  Captured before and after Settings Voice input screenshots in light 1280px and dark 390px with zero console or HTTP errors.
  - [before-voice-settings.png](T0419-add-an-on-device-only-voice-option-that/before-voice-settings.png).
  - [after-voice-settings.png](T0419-add-an-on-device-only-voice-option-that/after-voice-settings.png).
  - [after-voice-settings-dark-390.png](T0419-add-an-on-device-only-voice-option-that/after-voice-settings-dark-390.png).

- [2026-12-16] **[Doc]**
  Updated docs/requirements.md (VOI-15), docs/tutorial/faq.md, and CHANGELOG.md. Size note: option, availability checks, Settings pack UI, and tests form one indivisible unit.

- [2026-12-16] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-16] **[Review]**
  Round 1 approved by @gemini: Approved.
  - Findings: [review-findings-1.md](T0419-add-an-on-device-only-voice-option-that/review-findings-1.md).

- [2026-12-16] **[Complete]**
  Task completed successfully.

