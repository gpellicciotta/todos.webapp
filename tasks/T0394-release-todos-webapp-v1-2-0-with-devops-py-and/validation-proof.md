# Validation Proof: T0394

## Walkthrough & Validation

Command: `python scripts/devops.py release 1.2.0 --yes` (exit code 0)

```text
[... 525 lines omitted ...]
Release         : v1.2.0, dated 2026-12-07
Next version    : v1.2.1-pre
Files           : CHANGELOG.md, package.json, package-lock.json, src/js/version.js, src/service-worker.js, scripts/sw-precache-hashes.json
Checks          : ran: service worker, unit, lint, e2e, Ruff, pytest
Local commands, after the question:
  git commit -m "Released v1.2.0."
  git tag -a v1.2.0 -m "Released v1.2.0."
  git commit -m "Opened v1.2.1-pre development after releasing v1.2.0."
Commands that publish:
  git push --atomic origin main v1.2.0
  git push origin plan
  gh release create v1.2.0 --title v1.2.0 --notes "<the changelog entry of v1.2.0>"
Also published  : 44 commit(s) not yet on origin/main
[... 35 lines omitted ...]
[OK] Pushed main and v1.2.0 together.
[OK] Pushed plan.
[... changelog notes omitted ...]
https://github.com/gpellicciotta/todos.webapp/releases/tag/v1.2.0
[OK] Created the GitHub release v1.2.0.
[OK] Released v1.2.0. Follow the Pages run in the Actions tab, then reload the site once.
```

Check results from the same run:

```text
 Test Files  88 passed (88)
      Tests  2506 passed (2506)
  477 passed (7.7m)
All checks passed!
89 passed in 102.17s (0:01:42)
```

Command: `gh run view 47820751174` (exit code 0)

```text
✓ main Pages · 47820751174
Triggered via workflow_dispatch about 14 minutes ago

JOBS
✓ Test in 10m35s (ID 146634358885)
✓ Deploy in 15s (ID 146640599731)

ARTIFACTS
github-pages

For more information about a job, try: gh run view --job=<job-id>
View this run on GitHub: https://github.com/gpellicciotta/todos.webapp/actions/runs/47820751174
```

Command: `node check-live.cjs` (scratch Playwright check of the live site, exit code 0)

```text
sw https://apps.pellicciotta.com/todos.webapp/service-worker.js
about Version 1.2.1-pre · Built 7 Dec 2026 | v1.2.1-pre | v1.2.0
errors 0 []
```
