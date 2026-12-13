## Walkthrough & Validation
Documentation change to [Form Commit Controls](../../../../docs/specs/ui-design.md#form-commit-controls), following [technical-spec.md](technical-spec.md).

### Key Changes
- Rules 1 to 3 use the owner's 2026-12-12 wording; Rule 1 keeps its Escape restore sub-bullets.
- Three spec sentences were trimmed to at most 20 words without changing their meaning.
- A new `#### Task Configuration Draft` section holds the decided T0450 design.
- The audit merges the four Task Configuration rows and applies every listed verdict.
- The task editor and Foods lines that cited the old Rule 2 now point at T0450 and T0449.
- **[Decided]** The due picker wireframe drops the rejected `Cancel` before `Set`, matching the app and audit.
- The wireframe list notes that the Goal and recurrence and Unit edit states show today's pairs.

### Markdownlint Completion Check
Command: `npx --yes markdownlint-cli2 docs/specs/ui-design.md`, run on `main` and on the branch (both exit code 1).
No project config exists, so the defaults flag 1,313 findings on `main`.
Rule counts on `main` (left) against the branch (right), via `diff` of `uniq -c` output:

```text
main total: 1313
branch total: 1326
3c3
<    1159 error MD013
---
>    1172 error MD013
7c7
<      47 error MD032
---
>      48 error MD032
9c9
<       3 error MD058
---
>       2 error MD058
```

The added MD013 findings are lines over the default 80 characters, which the file never follows.
The added MD032 finding is a sentence directly introducing a list, which the Markdown guidelines require.
One MD058 finding is gone: a blank line now ends the audit table.

### Anchors and Stale References
Command: anchor and T0444 grep over the spec and wireframes (exit code 0).

```text
form-commit-controls: links=4 heading=1
task-configuration-draft: links=1 heading=1
form-commit-audit: links=0 heading=1
docs/specs/ui-design.md:0
docs/design/ui-wireframes.html:0
```

### Wireframe Doc-Link Unit Tests
Command: `npx vitest run tests/unit/wireframes.test.js` (exit code 0).

```text
 Test Files  1 passed (1)
      Tests  18 passed (18)
   Start at  09:44:05
   Duration  343ms (tests 64%, import 15%, transform 10%, setup 8%, worker 4%)
```

### Wireframe Browser Tests
Command: `npx playwright test tests/e2e/wireframes.spec.js --reporter=line` (exit code 0).

```text
[77/79] [chromium] › tests\e2e\wireframes.spec.js:1252:1 › loading skeletons show the frame and pulsing placeholder rows, with a hidden status and no empty state (T0433)
[78/79] [chromium] › tests\e2e\wireframes.spec.js:1297:1 › loading skeleton rows align and keep their lines together, where the real rows start, at a phone and a desktop width (T0433)
[79/79] [chromium] › tests\e2e\wireframes.spec.js:1330:1 › loading skeletons hold still under reduced motion (T0433)
  79 passed (1.9m)
```
