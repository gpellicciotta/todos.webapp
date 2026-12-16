---
task: T0420
round: 1
verdict: approved
reviewer: "@gemini"
reviewed_at: 2026-12-16T07:49:15Z
reviewed_commit: "cd2a9310"
base_commit: "cd2a931"
branch: task/T0420-turn-spoken-english-phrases-into-quick-add-tags
session: antigravity-20261216-b388f2
session_agent: antigravity
session_created_at: 2026-12-16T07:46:22Z
---
# Preview Findings: Task T0420

## Summary
Approved T0420 for implementation.
The task file and technical specification are clear, well-scoped, and actionable on top of completed T0418.
No validation errors occurred, and sizing stays within the typical line without requiring human escalation.

## Sizing and Protocol Compliance
- **Validation:** `plan tasks validate --verbose` exited 0 (`valid: true`, 0 failures, no `TF028`).
- **Warning (`TF029`):** Frontmatter still lists `needs: [T0418]`, while `PLAN.md` cleared it after T0418 completed. `PLAN.md` is authoritative and the next lifecycle write syncs frontmatter.
- **Test specification (`TF028`):** `technical-spec.md` defines both `- Unit:` and `- Integration:` scenarios with no placeholders.
- **Sizing:** Single feature in one subsystem (add-bar voice input). Nine declared files include two new files (`src/js/core/voice-tags.js`, `tests/unit/voice-tags.test.js`), leaving 7 counted modified files and 250 estimated lines—within the 8-file / 400-line typical line.
- **Completion check:** Runnable command declared (`npx vitest run tests/unit/voice-tags.test.js && npx playwright test voice-input`).
- **TDD & review policy:** Steps follow TDD ordering (`[Preview]` -> failing tests -> verify failure -> implement -> verify -> docs -> `[Review]`). No new UI elements are added, so `review: agent` satisfies `AGENTS.md`.
- **Owner preview note:** `## Goals` and `technical-spec.md` mention owner confirmation, superseded by `@gpellicciotta` lowering `preview` to `agent` on 2026-12-16.

## Risks & Recommendations
- **Trailing period stripping (`src/js/views/add-bar.js`):** Line 475 strips a trailing period on final transcripts, turning `9 a.m.` into `9 a.m`. Normalize both `a.m.`/`a.m` and `p.m.`/`p.m`, or convert before stripping a trailing sentence period.
- **Viewer mode (`readOnly`):** Viewers only search (`VO-14`). Skip spoken tag conversion when `readOnly` is true so search terms stay plain text.
- **Existing field text (`started.base`):** Convert only the new final utterance before joining with `started.base` so previously typed text stays intact.
- **Empty descriptions and tag conflicts:** Validate candidate tags through `parseQuickAdd` (e.g., against remaining description) so `due` next to `repeat` or tag-only utterances keep spoken words without warnings.
- **Special list names:** Format matched list names with `[list: <name>]` if they start with a quick-add keyword (`due:`, `repeat:`, `list:`) and escape `]` as `\]`.
- **Unit coverage for `add-bar.js`:** Consider adding `add-bar.js` voice-tag wiring tests (interim raw, final converted for `en*`, non-English raw) in `tests/unit/add-bar.test.js`; log it if touched (8 counted files, still at the typical line).
- **Precache & preload checks:** Add `js/core/voice-tags.js` to `src/index.html` (`modulepreload`) and `src/service-worker.js` (`PRECACHE` + bumped `VERSION`), then run `node scripts/check-sw-version.mjs --update`.
