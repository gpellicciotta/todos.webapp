# Validation Proof for T0404

Playwright runs used `NO_PROXY=127.0.0.1,localhost`, because the sandbox proxy blocked Playwright's local server probe.

## Failing first (before the specimens existed)

```
npx playwright test tests/e2e/gallery-app.spec.js -g "Stats|outcome marks|chart tokens|target line|stat tiles"
  9 failed
```

## Completion check

```
npx playwright test tests/e2e/gallery-app.spec.js tests/e2e/gallery.spec.js
  41 passed (31.5s)
```

## Full unit suite

```
npm test
 Test Files  89 passed (89)
      Tests  2517 passed (2517)
```

## Other checks

- `npx eslint tests/e2e/gallery-app.spec.js`: no output.
- Raw-color search of `src/css/app-components.css` for hex, `rgb(`, and `hsl(`: no matches.
- `node scripts/sync-wireframe-icons.mjs` and `node scripts/check-sw-version.mjs --update` ran; VERSION is `2026-12-07.12`.
- Gallery screenshots of the Stats section in light and dark at 390 and 1280 px were inspected: the hatch, solid, and outline cues are distinct.

## Screenshots

The gallery had no Stats section before; the before shots show the last App components section (Help content) where Stats now follows.

- Light: [before, 390 px](before-last-app-section-light-390.png), [after, 390 px](after-stats-light-390.png), [before, 1280 px](before-last-app-section-light-1280.png), [after, 1280 px](after-stats-light-1280.png)
- Dark: [before, 390 px](before-last-app-section-dark-390.png), [after, 390 px](after-stats-dark-390.png), [before, 1280 px](before-last-app-section-dark-1280.png), [after, 1280 px](after-stats-dark-1280.png)
