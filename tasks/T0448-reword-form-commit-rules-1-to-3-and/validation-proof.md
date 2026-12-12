## Walkthrough & Validation
Documentation-only change to [Form Commit Controls](../../../docs/specs/ui-design.md#form-commit-controls) and its audit table.

### Sources of the Rewording
- T0444 cancel reason: Rule 1 covers entries and the due picker, since close cancels and Undo reverts.
- T0449: food unit edits save on change, so a form never mixes two commit styles.
- T0450: all Task Configuration fields form one draft with a single Save and Cancel bar.
- T0451: the new list draft gets a secondary Cancel before Create.

### Doc Link Tests
Command: `npx vitest run tests/unit/wireframes.test.js` (exit code 0).

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0448-reword-form-commit-rules-1-to-3-and


 Test Files  1 passed (1)
      Tests  18 passed (18)
   Start at  09:41:06
   Duration  384ms (tests 51%, transform 31%, import 8%, setup 6%, worker 3%)
```

### Whitespace Check
Command: `git diff --check` (exit code 0).

```text
warning: in the working copy of 'docs/specs/ui-design.md', LF will be replaced by CRLF the next time Git touches it
```
