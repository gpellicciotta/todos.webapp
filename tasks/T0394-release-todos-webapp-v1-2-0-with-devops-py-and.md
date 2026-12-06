---
id: T0394
owner: ~
needs: ['T0379', 'T0381', 'T0382', 'T0383', 'T0384', 'T0385', 'T0391', 'T0392', 'T0393', 'T0395', 'T0396']
branch: —
worktree: —
status: ready
started_at: —
ended_at: —
review: agent
preview: human
protocol: standard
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
- [ ] **[Preview]**   Obtain preview approval of the task definition before work starts.
- [ ] **[Read]**      Read the Release Procedure and Deployment sections of docs/devops.md.
- [ ] **[Verify]**    Run `python scripts/devops.py release 1.2.0 --dry-run`; every check passes.
- [ ] **[Implement]** Run `python scripts/devops.py release 1.2.0 --yes`; record the commits, tag, and pushes.
- [ ] **[Verify]**    Follow the Pages workflow run until it deploys; record its URL and result.
- [ ] **[Verify]**    Open the site, reload once, and check that Settings, About shows v1.2.1-pre.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Preview]**
  Preview raised from none to human.

