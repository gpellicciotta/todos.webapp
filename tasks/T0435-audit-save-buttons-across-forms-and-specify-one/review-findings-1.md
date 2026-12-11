---
task: T0435
round: 1
verdict: rejected
blocking: 3
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-11T07:54:18Z
---
# Review Findings: Task T0435 (Round 1)

## Summary
Reviewed commit `fceafffd` on branch `task/T0435-audit-save-buttons-across-forms-and-specify-one`.
The audit covers the right forms, and the follow-up tasks are a good pattern; keep both.
The rule is hard to read, and the owner wants a different rule, so the verdicts change too.

## Defects
1. **[Blocking] The rule is not clearly formulated**
   - Terms such as "inline edit mode", "commit must run atomically", and "action verb" are developer jargon.
   - The rule must be checkable against a screen by someone who has not read the code.
   - Write each rule as one plain sentence, then its consequences as short bullets with examples.
2. **[Blocking] The rule is not the owner's rule**
   - Replace the "Form Commit Controls" rule with these rules, in this order:
   - **Rule 1: every change is easy to revert.**
     - A one-field edit saves on change; setting the field back reverts it.
     - Escape in a field, before it loses focus, restores the value it had on focus.
     - A deletion goes to the recycle bin with an Undo toast.
     - A change that cannot be reverted asks first.
       Examples: permanent delete, Stop sharing, Disconnect, and an invitation that sends email.
   - **Rule 2: a change of values that only make sense together has explicit Save and Cancel buttons.**
     - The test is coupling, not count: two independent fields changed in a row are two simple changes.
     - Examples: a recurrence, a time target, a note with its Belongs to, an entry, and a new food with its units.
     - Independent fields that share a form, such as a task's description or a list's name, save one by one.
     - Save is the primary button, after a secondary Cancel; Enter saves and Escape cancels.
     - Cancel restores every value of the change.
     - Closing the panel discards an unchanged edit silently; with changes, it asks "Discard changes?" first.
   - **Rule 3: a form that creates something names its action instead of Save.**
     - Examples: `Add`, `Add note`, `Log`, `Create`, and `Invite`; it keeps a Cancel where rule 2 applies.
   - Keep the "Instant" design principle in step with rule 1.
3. **[Blocking] The audit and its follow-up tasks follow the old rule**
   - Redo every verdict of the Form Commit Audit against rules 1 to 3.
   - Add a column for how each form's changes are reverted, or why it asks first.
   - Check how the code saves today, notably recurrence, time target, the due picker, and Escape in fields.
   - Sharing's role change is a single value that picking the old role reverts.
     Under rule 1 it can save on change, so T0438 no longer follows; cancel it unless the new audit flags it.
   - Update T0437 and T0439 to the new verdicts, and add follow-up tasks for new findings.
   - Give UI follow-ups human review.

## Required Changes
- Update the Form Commit Controls section, the audit table, and the sections it touches in `docs/specs/ui-design.md`.
- Update the wireframes to match, including one "Discard changes?" question.
- Change follow-up tasks only through `plan` commands.

Review by Claude at the owner's request.
