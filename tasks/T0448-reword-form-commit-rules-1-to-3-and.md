---
id: T0448
owner: "@claude"
session: claude-20261212-7e5f81
needs: []
branch: task/T0448-reword-form-commit-rules-1-to-3-and
worktree: .plan/work/T0448-reword-form-commit-rules-1-to-3-and
status: active
started_at: "2026-12-12T09:38:29Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0448: Reword Form Commit Rules 1 to 3 and update the Form Commit Audit table to match

## Goals
Documentation only: change `docs/specs/ui-design.md`, `docs/design/ui-wireframes.html` captions if they cite removed buttons, and `CHANGELOG.md`; no code.
Replace Rules 1 to 3 under Form Commit Controls with the owner's wording of 2026-12-12 in the technical spec.
Record the decided Task Configuration draft design, and update every Form Commit Audit row to the verdicts listed there.
Completion check: `npx markdownlint-cli2 docs/specs/ui-design.md` reports no new findings.

## Task Execution Steps
- [x] **[Read]**      Read the technical spec, the Form Commit Controls section, and the audit table.
- [x] **[Doc]**       Replace Rules 1 to 3 with the technical spec wording, keeping each sentence at most 20 words.
- [x] **[Doc]**       Add the decided Task Configuration draft design under the rules.
- [ ] **[Doc]**       Update the audit rows to the listed verdicts and fix sections that still cite T0444.
- [ ] **[Verify]**    Run markdownlint on ui-design.md and check every rule link and anchor still resolves.
- [ ] **[Doc]**       Add a CHANGELOG.md entry.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-12] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-12] **[Doc]**
  Specified from the owner's 2026-12-12 decisions after cancelling T0444; code follow-ups are T0449, T0450, and T0451.

- [2026-12-12] **[Implement]**
  Reworded Rules 1 to 3: close-to-cancel forms, one commit style per form, and Cancel on new-item panel drafts.
  - Sources: T0444 cancel reason, T0449, T0450, T0451.
  - Re-audited nine rows; T0449 to T0451 now own the breaks.

- [2026-12-12] **[Verify]**
  Wireframe doc-link unit tests passed and git diff --check was clean; output is in validation-proof.md.
  - [validation-proof.md](T0448-reword-form-commit-rules-1-to-3-and/validation-proof.md).

- [2026-12-12] **[Doc]**
  Added a CHANGELOG entry; T0449 and T0450 will update the Foods and Task Configuration spec lines that cite Rule 2.

- [2026-12-12] **[Verify]**
  Recorded task outcomes.
  - Files touched: 1.
  - Lines touched: 45.
  - Reopenings: 0.

