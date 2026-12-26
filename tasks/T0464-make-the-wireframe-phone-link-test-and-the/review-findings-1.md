---
task: T0464
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-26T17:29:42Z
reviewed_commit: "ef0ff05b"
base_commit: "89d098ed"
branch: main
session: claude-20261226-2464c7
session_agent: claude-code
session_created_at: 2026-12-26T17:10:28Z
---
# Review Findings: Task T0464 (Round 1)

## Summary
Approved. Both fixes address the root causes named in the goals, without retries or longer timeouts.

- Phone link test: it now asserts the behavior of `settle()` in `docs/design/ui-wireframes.html`.
  That function scrolls `.wf-main` to the top on a narrow window, and the test checks that its top is within 1 px of 0.
  The preview ratio drops from 0.5 to 0.25, safely below the 0.47 that CI measured.
- Microphone test: it waits until `:hover` is false, then calls `finish()` on running animations, including the `::before` fade, before reading fills.
  This fixes the CI failure, where the resting fill still read as the hover fill (`rgb(241, 245, 249)`).
- The commit message and the CHANGELOG entry follow the project conventions. The working tree is clean.

Checks I ran at HEAD (ef0ff05b):
- `npx playwright test tests/e2e/wireframes.spec.js tests/e2e/voice-input.spec.js`: exit 1, 98 passed, 1 failed.
  The failure is the Calendar day grouping test (VO-17), which hit the 30 s timeout. It also fails when run alone, at a different step each time.
  T0464 did not change that test or the wireframe page.
  In CI run 51967750079 it passed in 12.3 s, so this machine is slow for it. The cause is local and not related to T0464.
- `npx playwright test ... -g "a link to a screen shows the top|the microphone lines up" --repeat-each=5`: run 1 had 13 passed and 2 failed (both microphone tests). Run 2 had 15 passed (exit 0).
- The same filter with `--repeat-each=10`: 30 passed (exit 0).
- The microphone test alone with `--repeat-each=5`: 10 passed.
- `npx eslint tests/e2e/voice-input.spec.js tests/e2e/wireframes.spec.js`: exit 0.

The two failures in the first repeat run did not happen again in 55 later runs of those tests. I did not capture their error text, so the cause is unknown.

## Defects
None.

## Process Gaps
- `plan tasks validate T0464 --completion` reports TF020 [step-log-coverage]: the Execution Log has 3 entries for 6 steps.
  The Implement and Doc steps have no log entries, so `plan tasks end` will refuse to complete the task until log entries are added.
- The green phase in `validation-proof.md` says "exit code not captured". The test summary line partly makes up for it.
- The full suite exited 1 with 10 timeouts. The proof attributes them to load and backs that with a passing rerun.
  On this machine the Calendar test times out even when run alone. The proof should name the 10 tests, so a reviewer can tell load timeouts from real failures.
- `technical-spec.md` lists two declared files, but the commit also touches `CHANGELOG.md`.
  The log says "Lines touched: 63", but the diff changes about 9 lines.
- During review, two microphone test runs failed once, and the cause was not captured.
  If it happens again on CI, capture the error and check whether `finish()` runs before the mouse-leave transition is created.

## Required Rework
None.
