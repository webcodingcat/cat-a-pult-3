# EXPERIMENTS: Cat-a-pult

What the feasibility check tried and what came out of it. The code of the
experiments is deleted; every entry contains what is needed to understand and
repeat the result.

The planning of every phase reads this file, so nothing is found out
twice.

## E1 The pinned stack installs and works together, including TypeScript 7

- Result: confirmed
- Checked on: 2026-12-10, with Node.js 24.6.0, npm 11.5.1
- By: experiment
- Status: valid

How it was checked:

```
package.json with exact pins: typescript 7.0.2, vite 8.4.2, vitest 5.1.2,
@playwright/test 1.65.2, @biomejs/biome 2.6.10
npm install --no-fund --no-audit
npx tsc --noEmit && npx vitest run && npx vite build && npx biome check src
tsconfig: target ES2022, module ESNext, moduleResolution bundler,
lib ["ES2022","ESNext.Disposable","DOM","DOM.Iterable"], types ["vite/client"],
strict, noEmit, verbatimModuleSyntax, erasableSyntaxOnly,
noUncheckedIndexedAccess, skipLibCheck
```

Observed: install exit 0, 97 packages, no peer warnings; type check, 4 unit
tests, build and lint all exit 0.

Consequence: typescript@7 is the native compiler without a stable
programmatic interface; tools that load the compiler as a library
(typescript-eslint, vite-plugin-checker, ts-node, dts plugins) do not
work and are not added. `vite.config.ts` with a `test` key needs
`/// <reference types="vitest/config" />` (otherwise TS2769), or a separate
`vitest.config.ts`. `biome init` defaults to tabs and double quotes; the
style is set in `biome.json`.

## E2 Playwright drives the game: clock, mouse, touch drag, base path

- Result: confirmed, with two limits
- Checked on: 2026-12-10, with @playwright/test 1.65.2 (chromium-1255,
  firefox-1572, webkit-2388)
- By: experiment
- Status: valid

How it was checked:

```
projects: Desktop Chrome, Desktop Firefox, Desktop Safari, Pixel 7, iPhone 15
webServer.command: 'npm run build && npm run preview'
preview: vite preview --port 4173 --strictPort
use.baseURL: 'http://localhost:4173/cat-a-pult-3/'; page.goto('./')
await page.clock.install();            // before goto
await page.clock.pauseAt(Date.now() + 60000);
await page.clock.runFor(5000);         // 599 or 600 steps of 1/120 s
// touch drag in the phone projects:
await canvas.dispatchEvent('pointerdown', { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX, clientY, buttons: 1 });
// then 'pointermove' and 'pointerup' the same way
```

Observed: 26 tests passed in 11.9 s across the five projects; scripts load
from `/cat-a-pult-3/assets/`; the row timer went from 20 to 15 after
`runFor(5000)`; a paused game added 0 steps.

Consequence: Playwright has only `touchscreen.tap()` for touch, so drags
are dispatched pointer events. `canvas.setPointerCapture(id)` throws for
them in Chromium and WebKit: input wraps it in try/catch and does not
depend on it. The clock is off by one step in 5 s: tests assert whole
seconds or allow one step.

## E3 The background pause can be triggered in a Playwright test

- Result: refuted for a real hidden page; confirmed for a simulated one
- Checked on: 2026-12-10, with @playwright/test 1.65.2
- By: experiment
- Status: valid

How it was checked:

```
// did not hide the page in any engine: second page + bringToFront(),
// Browser.setWindowBounds minimized, Page.setWebLifecycleState
await page.evaluate(() => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
  document.dispatchEvent(new Event('visibilitychange'));
});
```

Observed: with the simulated change the status reached `Paused` in all
five projects; every real route left `visibilityState` at `visible`
(Playwright issue 41873).

Consequence: the test of CTRL-05 simulates the change; the real switch is
checked by hand (UI-05). The shell pauses on `visibilityState ===
'hidden'` and adds at most 0.25 s of game time per frame.

## E4 The hex grid model with flipping parity is consistent and snapping works

- Result: confirmed
- Checked on: 2026-12-10, with Vitest 5.1.2
- By: experiment
- Status: valid

How it was checked:

```
x = col + 0.5 + shift * 0.5; y = 0.5 + row * sqrt(3) / 2; shift = (row + parity) % 2
field 10.5 wide; flight in 1/120 s steps at 18 units/s; walls at x = 0.5 and x = 10
contact: distance < 1 to a bubble, or y <= 0.5; snap to the nearest free cell
neighbours above and below: shifted row -> col and col + 1; unshifted -> col - 1 and col
```

Observed: 200 random fields keep every x when a row is added with the
parity flipped; 3000 random shots: the snapped cell was always free and a
neighbour of the hit bubble (or in the top row), at most 0.513 units from
the stop point.

Consequence: the snapped cell can have a row index beyond `rows.length`;
the core appends empty rows before writing and checks the death row
afterwards. Searching rows within 2 of the stop point is enough.

## E5 GitHub Pages serves a public repository of the free organisation webcodingcat

- Result: confirmed
- Checked on: 2026-12-10, with gh (read-only API calls) and the GitHub and
  Vite documentation
- By: documentation
- Status: valid

How it was checked:

```
gh api orgs/webcodingcat      # plan free; members may create public repositories and pages
workflow from vitejs/vite docs/guide/static-deploy-github-pages.yaml:
actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1            # v7.0.1
actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1          # v7.1.0
actions/configure-pages@45bfe0192ca1faeb007ade9deae92b16b8254a0d     # v6.0.0
actions/upload-pages-artifact@fc324d3547104276b827a68afc52ff2a11cc49c9  # v5.0.0, path ./dist
actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346        # v5.0.1
permissions: contents: read, pages: write, id-token: write
environment: github-pages; concurrency group: pages
```

Observed: other repositories of the organisation already deploy Pages by
workflow; `webcodingcat/cat-a-pult-3` does not exist yet.

Consequence: on the free plan Pages can only be enabled once the
repository is public; then `gh api -X POST
repos/webcodingcat/cat-a-pult-3/pages -f build_type=workflow`. The
workflow pins Node 24 instead of `lts/*`. `cache: 'npm'` needs a committed
`package-lock.json`.

## E6 The Playwright clock survives a reload and runs 170 s of game time quickly

- Result: confirmed
- Checked on: 2026-12-10, with @playwright/test 1.65.2, macOS, 10 CPUs
- By: experiment (phase 02)
- Status: valid

How it was checked:

```
Throwaway page with the game loop of src/shell/game.ts (dt = min(gap, 0.25),
fixed steps of 1/120 s, aria-label updated each frame, 120 bubbles drawn
on a DPR-sized 2D canvas), served by a small node server; a separate
Playwright config with the five projects of the project config.
Reload: openGame-like start (clock.install, goto, wait for label,
pauseAt(now+1000), runFor(100)), runFor(2000), localStorage.setItem,
page.reload(), then runFor(100), runFor(3000), read frames and localStorage.
Long run: runFor(170_000) as one call versus 10 x runFor(17_000).
```

Observed:

- After `page.reload()` the page runs on the installed clock, still paused
  at the same time; localStorage keeps its value in all five projects.
- The paused clock fires no animation frame after a reload: call
  `page.clock.runFor(100)` after `reload()` before waiting for anything the
  page draws; never call `install()` again.
- 170 s of game time with one `runFor`: chromium 5.8 s, firefox 6.5 s,
  webkit 0.9 s, phone-android 12.8 s, phone-ios 0.8 s (throwaway page);
  on the real game 2.8 / 3.1 / 0.6 / 6.7 / 0.7 s. It fits a 30 s test
  limit; each `runFor(n)` gives exactly n of game time.
- Chunks are not faster or more reliable; use them only to check a
  condition between them.
- `pauseAt(now + 1000)` in the opening helper costs about 0.75 s of game
  time (the 0.25 s cap); measure game time from after the opening.
- A Playwright config outside the project root writes `test-results/` into
  the working directory unless `outputDir` is set.
