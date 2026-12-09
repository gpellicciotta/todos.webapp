---
task: T0378
round: 2
verdict: rejected
blocking: 1
reviewer: "@giova"
reviewed_at: 2026-12-06T18:28:49Z
---
# Review Findings: Task T0378 (Round 2)

Reviewed by Claude at the owner's request, before handing it to the owner.
Reran the round 1 checks with a 20-character unit, "repetitions per side", and long comments.
Checked 340 to 1280 px, in light and dark; the red phase is now in validation-proof.md.

## Summary

Round 1 is fixed.
Entry values stay on one line from 360 px up, and comments wrap across the full width below the time.
Read-only edit fields show their borders.
The same unit rule now fails in the period heading above the entries, which round 1 missed.

## Defects

- **Blocking:** At 360 px the heading reads "This week · 1,250.125 of 150 repetitions per" with "side" on the next line.
  A value and its unit must stay together, as in the entries.
  - Keep each number with its unit unbroken in the heading, such as "150 repetitions per side".
    The heading may then wrap before that group, as a whole.
  - This also covers Reading headings, such as "latest 76.5 kg, max 78".
  - Extend the 360 px geometry test to the heading, and show it red first.
