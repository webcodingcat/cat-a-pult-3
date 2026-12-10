# Developing Cat-a-pult

This document is for people who work on the code. Players find everything
they need in the [README](../README.md).

## Prerequisites and setup

- Node.js 24 (see `.nvmrc`) with npm
- git

```sh
npm ci
npx playwright install   # browsers for the end-to-end tests
```

No administrator rights, accounts or secrets are needed.

## Commands

| Command              | What it does                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`        | Starts the development server with live reload                                                                     |
| `npm run build`      | Checks the types and builds the game into `dist/`                                                                  |
| `npm run preview`    | Serves the built game at http://localhost:4173/cat-a-pult-3/                                                       |
| `npm run typecheck`  | Checks the types without building                                                                                  |
| `npm run lint`       | Checks code style and common mistakes with Biome                                                                   |
| `npm run format`     | Fixes formatting and what Biome can fix safely                                                                     |
| `npm test`           | Runs the unit tests with Vitest                                                                                    |
| `npm run test:e2e`   | Builds the game and runs the end-to-end tests with Playwright in Chromium, Firefox, WebKit and two emulated phones |
| `npm run screenshot` | Builds the game and takes `docs/screenshot.png` (see below)                                                        |

`npm test` runs the unit tests in `src/` and the documentation checks in
`test/`. One file or directory: `npx vitest run src/core`. End-to-end tests:
append `-- -g "<name>"` to filter by test name, or `-- --project chromium`
for one browser (`firefox`, `webkit`, `phone-android`, `phone-ios`).

Open the game with `?seed=<number>` to get the same field and bubble
sequence every time.

## Code structure

- `src/core`: the rules, with no browser code. State is plain data; `step`
  advances it by a fixed time step and `applyIntent` takes aim and fire.
  Random numbers come from a seeded generator, so a seed replays a game.
  Grid maths, shot flight, wall bounce and snapping live here and are
  unit-tested. `resolve.ts` pops groups of three and drops loose bubbles and
  scores them, `rows.ts` adds the timed rows and detects the death row,
  `deal.ts` hands out the current and next bubble, and `testing.ts` holds
  state builders for tests.
- `src/render`: draws the state on the canvas at the size the shell works
  out for the window, in a neon look: dark background, glowing bubbles, a
  cat catapult. `renderer.ts` draws a frame and starts the animations;
  `palette.ts` holds the colours and the two checks the colours must pass
  (`colorDistance`, how different two bubble colours look, and
  `contrastRatio`, WCAG contrast against the background), which
  `palette.test.ts` runs; `sprites.ts` pre-renders one glowing bubble per
  colour and rebuilds them when the field size changes; `cat.ts` draws the
  cat, the cup and the dotted aiming line (the head turns part of the way
  towards the aim); `animations.ts` holds the timing of pops, falls and
  new rows. With `prefers-reduced-motion: reduce` set, pops and falls are a
  plain fade and a new row fades in instead of sliding; the renderer follows
  changes of the setting while the game runs. To tune the look, change the
  colours in `palette.ts` (the palette test says if they get too close or
  too dim), the glow in `sprites.ts` and `cat.ts`, and the durations and
  gravity at the top of `animations.ts`.
- `src/input`: turns mouse, touch and keyboard events into commands (aim,
  turn, fire, pause, help, restart) in field coordinates. It also exports
  `controls`, the list of keys and actions the help view shows; add a
  control there when you add one to the input.
- `src/storage`: the personal best, kept in `localStorage` (key
  `cat-a-pult:best`); it also works when storage is unavailable.
- `src/shell`: the page glue. It creates the game from the seed, runs the
  animation-frame loop, passes commands to the core, redraws, and keeps the
  canvas `aria-label` current ("Field: n bubbles, lowest row r"), which the
  end-to-end tests read. `hud.ts` fills the score bar (score, best, row
  timer, next bubble, status) and `overlay.ts` runs the game-over overlay
  with its "Play again" button; `createPanel` in the same file runs the start and
  pause overlays; all look up their elements in `index.html`.
  `views.ts` is a small state machine for the views (start, round, paused,
  help, over): `nextScreen(screen, action)` returns the next view, and
  `statusOf` gives the status text. The game pauses itself when the page is
  hidden. `help.ts` fills the help view from a rules list and `controls`;
  `layout.ts` sizes the field to the window.
- `src/main.ts` starts the shell; `e2e/` holds the browser tests:
  `game.spec.ts` (rules and rounds), `controls.spec.ts` (mouse, keyboard,
  touch) and `screen.spec.ts` (start, pause, help and game-over views).
  Shared helpers are in `e2e/helpers.ts`; `openRound` opens the game and
  presses Play, so a test starts in a running round.

Phone gestures are handled in `index.html`: `touch-action: none` and
`overscroll-behavior: none` stop scrolling, zooming and pull-to-refresh on
the game; text selection, the long-press callout and the tap highlight are
switched off. The viewport does not use `user-scalable=no`, because iOS
ignores it. The edge swipe for "back" belongs to the browser and cannot be
blocked.

The parts talk through the shell only: core knows nothing of render or input.

## Deployment

`.github/workflows/deploy.yml` builds the game with `npm run build` and
publishes `dist/` to GitHub Pages on every push to `main`. It can also be
started by hand from the Actions tab. Once per repository, enable it under
Settings, Pages, Source: GitHub Actions. The game is served at
https://webcodingcat.github.io/cat-a-pult-3/.

## Refreshing the screenshot

Run `npm run screenshot`. It builds the game, opens it with seed 1 in a
phone-sized portrait view and writes `docs/screenshot.png`. Commit the new
image when the look has changed.
