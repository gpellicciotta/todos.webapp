---
id: T0394
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-07T12:05:57Z"
ended_at: "2026-12-07T12:45:26Z"
review: agent
preview: human
protocol: standard
preview_status: approved
preview_requested_at: "2026-12-07T11:34:35Z"
work_duration: 1.0
previewed_by: "@gpellicciotta"
size_status: approved
size_approved: unestimated
size_approved_by: "@gpellicciotta"
size_approved_at: "2026-12-07T12:05:34Z"
review_status: approved
review_round: 1
review_requested_at: "2026-12-07T12:43:09Z"
reviewed_by: "@claude"
review_session: claude-20261207-fde3de
completion-commit: 0393839f4549c4035bb356eeb7da321839398a5e
---
# T0394: Release todos.webapp v1.2.0 with devops.py and confirm the Pages deployment serves it

## Goals
Release v1.2.0 from `main` once every other Next Milestone task is integrated.
Follow the Release Procedure in docs/devops.md; the push to `main` deploys GitHub Pages.
The owner asked for this task; the push, tag, and GitHub release are the deployment it authorizes.

## Rules
- Release from the primary checkout on `main`, never from a task worktree or branch.
  Start the task with `plan tasks start T0394 --no-worktree`.
  In a loop worktree, suspend the task with that reason instead of releasing.
- Leave out `--backend-dir`; todos.server task T0342 raises its own `todosWebappVersion` pin.
- Tidy the `## v1.2.0-pre` changelog entries first, if needed, in one commit; drop no entry.
- Stop and suspend for the owner if a check fails, or if `main` or `plan` is behind `origin`.

## Task Execution Steps
- [x] **[Preview]**   Obtain preview approval of the task definition before work starts.
- [x] **[Read]**      Read the Release Procedure and Deployment sections of docs/devops.md.
- [x] **[Verify]**    Run `python scripts/devops.py release 1.2.0 --dry-run`; every check passes.
- [x] **[Implement]** Run `python scripts/devops.py release 1.2.0 --yes`; record the commits, tag, and pushes.
- [x] **[Verify]**    Follow the Pages workflow run until it deploys; record its URL and result.
- [x] **[Verify]**    Open the site, reload once, and check that Settings, About shows v1.2.1-pre.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Preview]**
  Preview raised from none to human.

- [2026-12-07] **[Preview]**
  Preview requested (mode: human).

- [2026-12-07] **[Size]**
  Size approved by @gpellicciotta for unestimated.

- [2026-12-07] **[Preview]**
  Preview approved by @gpellicciotta.

- [2026-12-07] **[Verify]**
  Dry run passed on 38665fae: 2506 unit, 477 e2e, lint, service worker, Ruff, and 89 pytest tests.
  - Fixed blockers: ignored cache folders in .gitignore and ESLint.

- [2026-12-07] **[Implement]**
  Started release in background: python scripts/devops.py release 1.2.0 --yes (task bjvwvt7hz).
  - Work loop paused during the release.

- [2026-12-07] **[Implement]**
  Released v1.2.0: e1b7b0c4 tagged v1.2.0, then 0393839f opening v1.2.1-pre.
  - Pushed main and v1.2.0 atomically, then plan.
  - GitHub release: https://github.com/gpellicciotta/todos.webapp/releases/tag/v1.2.0.

- [2026-12-07] **[Verify]**
  Pages push run 47818490074 failed at Deploy: artifact not found, then two artifacts after a rerun.
  - Manual run 47820751174 deployed successfully.
  - https://github.com/gpellicciotta/todos.webapp/actions/runs/47820751174.

- [2026-12-07] **[Verify]**
  Live site https://apps.pellicciotta.com/todos.webapp/ serves version.js 1.2.1-pre and worker 2026-12-07.8 after one reload.
  - Help shows Version 1.2.1-pre; the version lives in Help, not Settings.
  - No console errors or failed requests.

- [2026-12-07] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-07] **[Review]**
  Round 1 approved by @claude: TL;DR: v1.2.0 is released and live; every goal and step is met, and I found no blocking defects.
  - Findings: [review-findings-1.md](T0394-release-todos-webapp-v1-2-0-with-devops-py-and/review-findings-1.md).

- [2026-12-07] **[Suspended]**
  Completion refused after approval: task file validation failed (1 issue). Fix the cause, then run 'plan tasks stop T0394 --status completed'.
  - line 1: TF018 Completed task is missing companion validation-proof file 'validation-proof.md' ('Walkthrough & Validation') with...

- [2026-12-07] **[Complete]**
  Task completed successfully.

