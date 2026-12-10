# ARCHITECTURE: Cat-a-pult

<!-- What other components build on: components, interfaces and their
     meaning, data schema, formats, flows. How a component works inside
     (timeouts, step orders, retries, workarounds) goes into code comments.
     Every phase reads this file. -->

## Overview

The rules live in a pure core that knows neither browser nor canvas: plain
game state in, plain game state out, advanced in fixed time steps with a
seeded random generator kept inside the state. The shell runs the loop,
takes intents (aim, fire, pause, restart) from the input component, shows
HUD and overlays as DOM elements, and hands the state to the renderer,
which draws field, bubbles and the cat catapult on a canvas. Storage keeps
the personal best in the browser, with a format version.

Source layout: `src/core/`, `src/storage/`, `src/render/`, `src/input/`,
`src/shell/`, entry `src/main.ts`, page `index.html`. Unit tests sit next
to the code as `*.test.ts`; checks of the documentation in `test/`;
end-to-end tests in `e2e/`; the README screenshot spec in `e2e-screenshot/`
with its own `playwright.screenshot.config.ts`.

## Coordinates and units

- Field units: one bubble has diameter 1. The field is `COLS + 0.5` wide;
  x grows to the right, y grows downwards, y = 0 is the top edge.
- Cell `(row, col)`, `col` in `0..COLS-1`. The centre of a cell is
  `x = col + 0.5 + shift(row) * 0.5`, `y = 0.5 + row * ROW_HEIGHT` with
  `ROW_HEIGHT = sqrt(3) / 2`. `shift(row)` is 0 or 1 and alternates per
  row; `state.parity` says which rows are shifted, and flips whenever a
  row is added at the top, so existing bubbles keep their x position.
- Angles in radians, measured from the positive x axis counter-clockwise
  on screen: `PI / 2` is straight up. The aim is clamped to
  `[AIM_MIN, AIM_MAX]`.
- Time in seconds of game time. The core never reads a clock.
- The values of `COLS`, the death line, speeds, timer and scoring are in
  SPEC.md under "Game parameters" and in code in `src/core/config.ts`.

## Components

### core (`src/core/`)

- Purpose: all rules: hex grid, shot and bounce, snapping, popping,
  falling, row timer, dealing colours, scoring, game over.
- Interface (exported from `src/core/index.ts`):

  ```ts
  type Color = 0 | 1 | 2 | 3 | 4;
  type BubbleKind = 'plain';            // grows with special bubbles
  interface Bubble { color: Color; kind: BubbleKind }
  type Cell = Bubble | null;
  type Phase = 'ready' | 'flying' | 'over';

  interface Shot { x: number; y: number; vx: number; vy: number; bubble: Bubble }

  interface GameState {
    rows: Cell[][];        // rows[0] is the top row; every row has COLS cells
    parity: 0 | 1;         // shift(row) = (row + parity) % 2
    phase: Phase;
    aim: number;           // radians
    current: Bubble;       // on the catapult
    next: Bubble;          // preview
    shot: Shot | null;     // set while phase is 'flying'
    score: number;
    rowTimer: number;      // seconds until the next row
    rowInterval: number;   // current length of the timer
    rowsAdded: number;
    rng: number;           // state of the seeded generator
  }

  type Intent =
    | { type: 'aim'; angle: number }
    | { type: 'fire' };

  type GameEvent =
    | { type: 'shot' }
    | { type: 'bounce'; x: number; y: number }
    | { type: 'landed'; row: number; col: number }
    | { type: 'popped'; cells: { row: number; col: number; bubble: Bubble }[]; points: number }
    | { type: 'fell'; cells: { row: number; col: number; bubble: Bubble }[]; points: number }
    | { type: 'rowAdded' }
    | { type: 'gameOver'; score: number };

  function createGame(seed: number): GameState;   // 5 random start rows; later modes add an options argument
  function applyIntent(state: GameState, intent: Intent): { state: GameState; events: GameEvent[] };
  function step(state: GameState, dt: number): { state: GameState; events: GameEvent[] };
  function cellCenter(state: GameState, row: number, col: number): { x: number; y: number };
  const config: Readonly<{ COLS: number; DEATH_ROW: number; FIELD_WIDTH: number; FIELD_HEIGHT: number; CANNON_X: number; CANNON_Y: number; AIM_MIN: number; AIM_MAX: number; STEP: number; TURN_RATE: number; /* and the parameters of SPEC.md */ }>;
  ```

  `applyIntent` and `step` never mutate their argument. `fire` is ignored
  unless the phase is `ready`. `step` is called with `dt = config.STEP`;
  the row timer runs in the phases `ready` and `flying`; a row that is due
  while a shot flies is added as soon as the shot has been resolved.
  Pausing is not a core state: the shell stops calling `step`.
- Depends on: nothing

### storage (`src/storage/`)

- Purpose: personal best in localStorage, versioned, tolerant of blocked
  storage and unreadable data.
- Interface:

  ```ts
  interface BestStore { load(): number; save(score: number): void }
  function createBestStore(storage?: Pick<Storage, 'getItem' | 'setItem'>): BestStore;
  ```

  Key `cat-a-pult:best`, value the JSON text `{"v":1,"best":<integer>}`.
  `load` returns 0 for a missing, unreadable or foreign value; `save`
  writes only a higher score. When storage throws or is missing, the store
  keeps the value in memory and never throws.
- Depends on: nothing

### render (`src/render/`)

- Purpose: draws the state on the canvas: pre-rendered glowing bubbles,
  cat catapult, aiming line, death line, animations; owns the palette.
- Interface:

  ```ts
  interface Renderer {
    resize(cssWidth: number, cssHeight: number, dpr: number): void;
    notify(events: GameEvent[]): void;      // starts pop and fall animations
    draw(state: GameState, now: number): void; // now: seconds, for animations
    reset?(): void;                         // drops running animations; the shell calls it on a new round
  }
  function createRenderer(canvas: HTMLCanvasElement): Renderer;
  const palette: Readonly<{ background: string; bubbles: readonly [string, string, string, string, string]; danger: string }>; // danger: death line, timer warning
  function colorDistance(a: string, b: string): number;   // OKLab distance * 100
  function contrastRatio(a: string, b: string): number;   // WCAG 2
  ```

  The canvas shows exactly the field (`FIELD_WIDTH` by `FIELD_HEIGHT`
  field units) scaled to its CSS size. `palette`, `colorDistance` and
  `contrastRatio` live in `src/render/palette.ts` and need no DOM.
- Depends on: core (types, `cellCenter`, `config`)

### input (`src/input/`)

- Purpose: turns mouse, touch (pointer events) and keyboard into intents
  and commands.
- Interface:

  ```ts
  type Command =
    | Intent
    | { type: 'turn'; dir: -1 | 0 | 1 }   // arrow key held: 1 left, -1 right, 0 released
    | { type: 'pause' } | { type: 'restart' } | { type: 'help' };
  function attachInput(
    canvas: HTMLCanvasElement,
    toField: (clientX: number, clientY: number) => { x: number; y: number },
    emit: (command: Command) => void,
  ): () => void;   // returns the detach function
  const controls: readonly { keys: string; action: string }[]; // shown by the help view
  ```

  Mouse: moving aims, a click fires. Touch: dragging aims, lifting the
  finger fires. Mouse and touch emit `aim` with the angle from the cannon
  to the pointer. Keyboard: the left and right arrows emit `turn` on key
  down and `turn` with `dir: 0` on key up; the shell keeps the direction
  and, before every `step`, applies an `aim` intent of
  `state.aim + dir * config.TURN_RATE * config.STEP` (left increases the
  angle). Input knows neither the current aim nor the time. Space fires,
  `P` or Escape pauses, `H` opens the help, Enter restarts after game over.
- Depends on: core (types, `config`)

### shell (`src/shell/`, `src/main.ts`, `index.html`)

- Purpose: page, sizing to the viewport, game loop with a fixed time
  step, HUD, overlays (start, help, pause, game over), pause in the
  background, wiring of the others.
- Interface to the page (what end-to-end tests and assistive technology
  read; all of it is visible to the player):
  - `[data-testid="score"]`, `[data-testid="best"]`: the numbers
  - `[data-testid="row-timer"]`: whole seconds until the next row
  - `[data-testid="next"]`: the next bubble, with the colour name as
    `aria-label`
  - `[data-testid="status"]`: an `aria-live` text, one of `Ready`,
    `Playing`, `Paused`, `Game over`
  - buttons with the accessible names `Play`, `Pause`, `Resume`, `Help`,
    `Close`, `Play again`
  - the canvas has `role="img"` and an `aria-label` that summarises the
    field: number of bubbles and the lowest occupied row
  - URL parameter `seed=<integer>` fixes the random seed of the round;
    without it the seed comes from the clock
- Depends on: core, storage, render, input

## Extension to the target vision

- Special bubbles: every bubble has a `kind` next to its colour from the
  first version on, which only uses `plain`; a new kind adds its effect in
  the core's resolution step after `landed`, its dealing rule, and its
  sprite in render. State shape and interfaces stay.
- Sound and richer effects: the core already reports what happened as
  `GameEvent`s; a sound component receives the same events the renderer
  gets through `notify`, plus a mute switch in the shell.

Possible later, not ruled out: an online leaderboard submits the score of
the `gameOver` event; continuing a round after a reload serialises
`GameState`, which is plain data; a "clear the field" mode and levels are
other ways of creating the initial `rows`; an installable app and further
languages only touch the shell.

## Verified assumptions

- The pinned stack installs and works together (E1): type check, unit
  tests, build, lint. TypeScript 7 is the native compiler and has no
  stable programmatic interface: no tool that loads the compiler as a
  library (typescript-eslint, vite-plugin-checker, ts-node) is added.
  `vite.config.ts` with a `test` key needs
  `/// <reference types="vitest/config" />`.
- Playwright drives the game in Chromium, Firefox, WebKit and two phone
  emulations under the base path, with `page.clock` running the fixed
  time step (E2). Touch dragging is driven with dispatched pointer events
  of type `touch`; `setPointerCapture` throws for them, so input wraps it
  in try/catch and does not depend on it. Clock-driven tests assert whole
  seconds or allow one step of tolerance.
- No test browser really hides a page (E3): the end-to-end test of the
  background pause sets `document.visibilityState` to `hidden` and
  dispatches `visibilitychange`. The shell pauses on
  `visibilityState === 'hidden'` (and on `pagehide`) and adds at most
  0.25 s of game time per frame.
- The grid model with the flipping parity is consistent, and snapping to
  the nearest free cell always finds a free neighbour of the hit bubble
  (E4). The snapped cell can lie in a row beyond `rows.length`: the core
  appends empty rows before writing and checks the death row afterwards.
- GitHub Pages works for a public repository of the free organisation
  `webcodingcat`, deployed by workflow (E5). Pages can only be enabled
  once the repository is public.
