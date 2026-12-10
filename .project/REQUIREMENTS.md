# REQUIREMENTS: Cat-a-pult

One line per requirement: one checkable capability, its goal in IDEA.md, its
test level. IDs are a category prefix and a number; they never change and
are not reused.

Test levels: `unit` (checked in code), `e2e` (against the real environment
or a browser), `none` (wiring or configuration the tests around it cover),
`manual` (only what no test can judge; the user checks it).

## Milestone 1

### Field and rules (`GRID`)

- GRID-01 Bubbles sit on a hexagonal grid; every row is shifted by half a
  bubble against the row above (goal 1) [unit]
- GRID-02 A shot bubble flies in a straight line at the chosen angle and
  bounces off the side walls (goal 1) [unit]
- GRID-03 A shot bubble stops when it touches a bubble or the top edge and
  snaps into the nearest free cell (goal 1) [unit]
- GRID-04 Three or more connected bubbles of one colour pop when a shot
  bubble joins them (goal 1) [unit]
- GRID-05 Bubbles that no longer have a connection to the top edge fall
  down (goal 1) [unit]
- GRID-06 When the row timer runs out, a new row enters at the top and
  pushes all bubbles down by one row, keeping the half-bubble shift
  (goal 1) [unit]
- GRID-07 The row timer gets shorter as the round goes on, down to a lower
  limit (goal 1) [unit]
- GRID-08 The round ends when a bubble reaches the line above the cannon
  (goal 1) [unit]
- GRID-09 A new round starts with several filled rows (goal 1) [unit]
- GRID-10 Only colours that are still on the field are dealt as the
  current and the next bubble; when the field is empty, any of the five
  colours is dealt and the round goes on (goal 1) [unit]

### Points and personal best (`SCORE`)

- SCORE-01 Every popped bubble gives points, larger groups give more per
  bubble, fallen bubbles give a bonus (goal 1) [unit]
- SCORE-02 The personal best is updated at game over and is still there
  after reloading the page; the reload itself starts a new round
  (goal 1) [e2e]
- SCORE-03 The game stays playable when the browser blocks storage; the
  personal best then lasts for the visit only (goal 4) [unit]

### Controls (`CTRL`)

- CTRL-01 On a desktop the player aims with the mouse and fires with a
  click (goal 1) [e2e]
- CTRL-02 On a desktop the player can also aim with the arrow keys and
  fire with the space bar (goal 1) [e2e]
- CTRL-03 On a phone the player aims by dragging a finger and fires by
  lifting it (goal 4) [e2e]
- CTRL-04 The player can pause and continue with a key or a button; the
  row timer and the shot stand still while paused (goal 1) [e2e]
- CTRL-05 The game pauses by itself when the page reports that it went to
  the background (goal 4) [e2e]
- CTRL-06 After game over the player starts a new round with one click,
  tap or key (goal 1) [e2e]
- CTRL-07 On a real phone the page neither scrolls, zooms nor reloads
  while the player drags to aim (goal 4) [manual]

### Screen (`UI`)

- UI-01 Points, personal best, the time until the next row and the next
  bubble are visible during the round (goal 1) [e2e]
- UI-02 A help view, reachable from the start screen and from the pause,
  explains controls and rules (goal 4) [e2e]
- UI-03 On a phone in portrait the field fills the screen without being
  cut off; on a desktop it stands centred in the same proportions
  (goal 4) [e2e]
- UI-04 A round from start to game over and restart works in the engines
  of Chrome, Firefox and Safari (goal 4) [e2e]
- UI-05 The game is playable and runs smoothly in Safari on a real iPhone
  and Chrome on a real Android phone, and pauses there when the player
  switches to another app or tab (goal 4) [manual]

### Look (`LOOK`)

- LOOK-01 Every pair of bubble colours, and every bubble colour against
  the background, keeps the minimum colour distance set in UI-SPEC.md
  (goal 2) [unit]
- LOOK-02 The bubbles look loud and neon-like (goal 2) [manual]
- LOOK-03 The cannon is recognisably a cat catapult that turns with the
  aim, and an aiming line shows the direction of the shot (goal 3)
  [manual]
- LOOK-04 Popping and falling bubbles are animated (goal 2) [manual]

### Delivery (`DEPLOY`)

- DEPLOY-01 The built game works when served under the path
  `/cat-a-pult-3/` (goal 4) [e2e]
- DEPLOY-02 A workflow builds the game and deploys it to GitHub Pages on
  every push to `main` (goal 4) [none]

### Documentation (`DOC`)

They hold at the close of every phase, measured against what is built so
far, and belong to no single phase.

- DOC-01 Every npm script of the project is described in
  docs/DEVELOPMENT.md [unit]
- DOC-02 Once the help view exists (phase 03), it describes every control
  the game accepts and every rule that is built [manual]
- DOC-03 README.md addresses players only: what the game is, where to
  play it and how to play, shows a current screenshot of the game, and
  reads well [manual]
- DOC-04 The screenshot README.md shows exists in the repository, and
  every link inside the repository in README.md and docs/DEVELOPMENT.md
  resolves [unit]
- DOC-05 docs/DEVELOPMENT.md tells a developer how to set up, run, test
  and build the game, how the code is structured and how it is deployed,
  and reads well [manual]

## Later

What the target vision in IDEA.md will need, not built yet. No test level
until a milestone takes it in.

- SPEC-01 Special bubbles: bomb, rainbow joker, row clearer
- SND-01 Sound for shooting, popping and game over, with a mute switch

## Out of scope

| What | Why |
|------|-----|
| Accounts, ads, tracking | Non-goal in IDEA.md |
| Multiplayer | Non-goal in IDEA.md |
| Online leaderboard | Not chosen; "Possible later" in IDEA.md |
| Symbols for colour-blind players, further languages | "Possible later" in IDEA.md |
| Continuing an interrupted round after a reload | Not chosen; "Possible later" in IDEA.md |
| Installable app | "Possible later" in IDEA.md |
| "Clear the field" mode, hand-built levels | "Possible later" in IDEA.md |

## Coverage

| Requirement | Phase | Done |
|-------------|-------|------|
| GRID-01 | 01 | x |
| GRID-02 | 01 | x |
| GRID-03 | 01 | x |
| CTRL-01 | 01 | x |
| DEPLOY-01 | 01 | x |
| DEPLOY-02 | 01 | x |
| GRID-04 | 02 | x |
| GRID-05 | 02 | x |
| GRID-06 | 02 | x |
| GRID-07 | 02 | x |
| GRID-08 | 02 | x |
| GRID-09 | 02 | x |
| GRID-10 | 02 | x |
| SCORE-01 | 02 | x |
| CTRL-06 | 02 | x |
| UI-01 | 02 | x |
| CTRL-02 | 03 | x |
| CTRL-03 | 03 | x |
| CTRL-04 | 03 | x |
| CTRL-05 | 03 | x |
| CTRL-07 | 03 | x |
| UI-02 | 03 | x |
| UI-03 | 03 | x |
| UI-04 | 03 | x |
| UI-05 | 03 | x |
| SCORE-02 | 02 | x |
| SCORE-03 | 02 | x |
| LOOK-01 | 04 | x |
| LOOK-02 | 04 | x |
| LOOK-03 | 04 | x |
| LOOK-04 | 04 | x |
