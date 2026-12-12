## Walkthrough & Validation

### Summary
- Replaced the three stale close-control bullets with one rule naming `.app__view-close` in the top bar.
- Added the glyph inset exception to the bare-number decision and named it in the icon-button rule.
- Replaced five accessibility bullets duplicating the shared UI guidelines with one link; kept the app-specific rules.

### Link and class check
Command (PowerShell, exit code 0): `Test-Path` on each changed link target, `Select-String` for each named class in `src/`, a search for leftover stale wording, and `git diff --numstat`.
The ui-guidelines link resolves from the primary checkout, as the sibling repo convention requires.

```text
main-checkout link: True
tokens.test.js: True
app__view-close in src: 2
icon-button in src: 12
account-menu in src: 7
8	9	docs/specs/visual-style-guide.md
```

No search hit for `top-end row` remains in `docs/specs/`.
