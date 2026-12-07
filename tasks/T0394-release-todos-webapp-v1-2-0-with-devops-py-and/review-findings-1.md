---
task: T0394
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-07T12:44:07Z
reviewed_commit: "0393839f"
base_commit: "38665fae"
branch: main
session: claude-20261207-fde3de
session_agent: claude-code
session_created_at: 2026-12-07T12:43:18Z
---
# Review Findings: Task T0394 (Round 1)

## Summary
TL;DR: v1.2.0 is released and live; every goal and step is met, and I found no blocking defects.

Checked independently:
- `e1b7b0c4` ("Released v1.2.0.") sets `package.json` and `version.js` to `1.2.0`. The changelog heading is `## v1.2.0 [released: 2026-12-07]`.
- `0393839f` opens `v1.2.1-pre`, with an empty `## v1.2.1-pre` changelog section.
- No changelog entry was dropped: the `v1.2.0-pre` entries moved unchanged under `v1.2.0`.
- Tag `v1.2.0` is annotated and peels to `e1b7b0c4`. `origin/main` equals local `HEAD` `0393839f`, and the tag is on origin.
- The GitHub release `v1.2.0` exists. It is not a draft or prerelease, and its body matches the changelog entries.
- Pages run `47820751174` (workflow_dispatch on `main`) concluded `success`, with the Test and Deploy jobs both `success`.
- The live site `https://apps.pellicciotta.com/todos.webapp/` serves `version.js` with `1.2.1-pre` and `BUILD_DATE` `2026-12-07`. Its service worker is `2026-12-07.8`, which matches `0393839f`.
- Failed push run `47818490074` failed at Deploy with "Multiple artifacts named github-pages ... Artifact count is 2". The log supports the task's account: a rerun left two artifacts, and a fresh manual run succeeded.
- `tests/unit/preferences.test.js` (checks `VERSION` against `package.json`) passes, 24 of 24.
- `--backend-dir` was left out, as the Rules require.

## Defects
None.

## Process Gaps
- The Execution Log says Settings, About shows the version, but the version is in Help. The log notes this (non-blocking).
- The `version.js` comment still says "Settings shows under About". Only the comment is stale; no behavior is affected (non-blocking).
- The task steps say "Follow the Pages workflow run until it deploys". The push run failed and a manual dispatch fixed it, and the log records both. The artifact-duplication failure looks like a rerun side effect, so I did not find a workflow defect. If it recurs, a follow-up task may be worthwhile (non-blocking).
- I did not re-run the full suite (2506 unit, 477 e2e, lint, Ruff, pytest). I relied on the logged dry-run on `38665fae`. The release diff touches only version, changelog, and service-worker hash files, so this does not affect the verdict.

## Required Rework
None.
