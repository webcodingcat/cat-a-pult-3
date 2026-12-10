# DECISIONS

Every decision Claude takes without asking, and every assumption, is recorded
here, as long as it holds. Newest entries first.

Format:

```
## <date> <short title>

- Type: decision | assumption | change | approval
- Phase: idea | spec | phase <id> | change | feedback | upgrade
- What: <one sentence>
- Why: <one sentence>
- Cost of change: low | medium | high
- Replaces: <date> <title of the earlier entry>   (only if it replaces one)
```

The cost is high when a later change needs a migration or breaks something
others already use: data schema, file and save formats, public URLs and
interfaces, authentication. Claude never takes such decisions alone. They are
taken with the approval of the spec or by an answer from the user.

An entry that revokes or changes an earlier one states in full what holds
now, names the earlier entry under `Replaces:`, and the earlier entry is
deleted, so this file holds only what is valid.

Keep entries short and their titles telling: phases find the entries
they need by their titles and do not read this file in full. Details belong
in ARCHITECTURE.md or the plan.

<!-- Entries follow below this line, newest first. -->

## 2026-12-10 Repository created public from the start

- Type: decision
- Phase: spec
- What: The repository webcodingcat/cat-a-pult-3 was created public at setup, not private first; GitHub Pages is still switched on only before the first release.
- Why: The user said: create it public right away.
- Cost of change: low


## 2026-12-10 Spec approved by the user

- Type: approval
- Phase: spec
- What: The user approved the summary of what is built: stack on Node 24, components, documentation (in-game help, player README with screenshot, docs/DEVELOPMENT.md), four phases, test levels, and the decisions with high consequences: public address, personal best format, the seed URL parameter, the palette and the game parameters as start values.
- Why: Answer "yes, fits" to the summary.
- Cost of change: low


## 2026-12-10 Node.js 24 instead of 26

- Type: decision
- Phase: spec
- What: The project uses Node.js 24, as installed on the user's machine (24.6.0), locally and in the workflows; the whole stack was verified under it (E1, E2). Node 26 LTS was not tried.
- Why: The user said: we use Node 24, as it is already installed.
- Cost of change: low


## 2026-12-10 Background pause is tested with a simulated visibility change

- Type: decision
- Phase: spec
- What: The end-to-end test of CTRL-05 sets document.visibilityState to hidden and dispatches visibilitychange, because no Playwright browser really hides a page (E3); the real switch to the background is part of the manual check UI-05.
- Why: The feasibility check tried a second tab, minimising and lifecycle states in all engines; none changed the visibility.
- Cost of change: low

## 2026-12-10 Touch dragging is tested with dispatched pointer events

- Type: decision
- Phase: spec
- What: The end-to-end test of CTRL-03 dispatches pointer events of type touch on the canvas in the phone emulations, because Playwright only offers a tap for touch (E2); real fingers are the manual checks CTRL-07 and UI-05.
- Why: Verified in the Chromium and WebKit phone emulations by the feasibility check.
- Cost of change: low


## 2026-12-10 Documentation: in-game help, player README with screenshot, separate developer document

- Type: change
- Phase: spec
- What: Players get the help inside the game. README.md is for players only (what the game is, where to play, how to play) and contains a screenshot of the game. Developer documentation lives separately in docs/DEVELOPMENT.md. The screenshot is taken by a script from the running game and refreshed at the close of every phase. The README ends with one line that points to the developer document (assumption by Claude).
- Why: The user first chose "in-game help plus README" without separate developer docs, then said: the README is only for players and contains a screenshot; developer documentation shall exist separately.
- Cost of change: low


## 2026-12-10 URL parameter seed fixes the random numbers of a round

- Type: decision
- Phase: spec
- What: `?seed=<integer>` makes a round use that seed for start rows and dealt colours; it stays in the production build as a harmless public feature (the same seed gives the same round) and is what end-to-end tests use for repeatable rounds.
- Why: Tests need repeatable rounds without a hidden debug entrance; a visible, documented parameter is the simplest honest way.
- Cost of change: medium


## 2026-12-10 Palette and contrast threshold

- Type: assumption
- Phase: spec
- What: Bubble colours pink #FF1F8E, cyan #00D9FF, green #4DFF3A, amber #FFA800, violet #7A3CFF on background #0B0B1A; threshold: every pair at least 25 apart in OKLab distance times 100, every colour at least 3:1 WCAG contrast against the background. Measured: smallest pair 27.5, smallest background contrast 3.6.
- Why: Of five candidate palettes this one had the largest smallest distance; the user asked for good contrast between the colours and judges the look by eye at the end.
- Cost of change: low

## 2026-12-10 Game parameters are start values

- Type: assumption
- Phase: spec
- What: 10 columns, game over at the fourteenth row, 5 start rows, row timer 20 s shrinking by 0.5 s per row to 8 s, 10 points per popped bubble plus 10 per bubble beyond the third, 20 per fallen bubble; all in one config file and tunable after the manual check.
- Why: The user left field size, timer and scoring to the design.
- Cost of change: low

## 2026-12-10 Personal best format

- Type: decision
- Phase: spec
- What: The personal best is stored under the localStorage key `cat-a-pult:best` as `{"v":1,"best":<integer>}`; unreadable values count as 0.
- Why: A version marker lets the format grow without losing the old best; approved by the user with the draft.
- Cost of change: high

## 2026-12-10 Draft approved by the user

- Type: approval
- Phase: spec
- What: The user approved the design draft: stack, components, requirements with test levels, four phases, real phones checked by hand.
- Why: Answer "yes, fits" to the draft shown again after the change to the reload behaviour.
- Cost of change: low


## 2026-12-10 A reload starts a new round, only the personal best is kept

- Type: change
- Phase: spec
- What: Nothing of a running round is saved; reloading or closing the page ends it and a new round starts. Only the personal best is stored in the browser. Continuing an interrupted round stays possible later.
- Why: The user first chose to continue the round after a reload and then changed the answer to the simpler option.
- Cost of change: medium
- Replaces: 2026-12-10 A round in progress survives a reload


## 2026-12-10 Stack: TypeScript, Vite, plain Canvas 2D, Vitest, Playwright, Biome

- Type: decision
- Phase: spec
- What: TypeScript 7.0.2, Vite 8.4.2, Canvas 2D without an engine, Vitest 5.1.2, Playwright 1.65.2, Biome 2.6.10 (Node.js: see the entry on Node.js 24); versions are the newest stable ones reported by the researcher on 2026-12-10 (npm registry, nodejs.org, GitHub releases).
- Why: A few hundred 2D sprites need no engine; Phaser and PixiJS add bundle size and pull rules into engine objects. Biome instead of ESLint because typescript-eslint 8.75.0 caps TypeScript below 6.1.
- Cost of change: medium


## 2026-12-10 Public address is webcodingcat.github.io/cat-a-pult-3

- Type: decision
- Phase: idea
- What: The game is served at the standard GitHub Pages address https://webcodingcat.github.io/cat-a-pult-3/ from the repository webcodingcat/cat-a-pult-3; a custom domain can be added later.
- Why: The user chose the standard address over a custom domain and named the account webcodingcat.
- Cost of change: high

## 2026-12-10 Bubble colours must contrast well with each other

- Type: decision
- Phase: idea
- What: The neon colours are chosen so that every pair of bubble colours, and every colour against the background, is clearly distinguishable; the contrast is measured against a threshold set in the design. Starting palette pink, cyan, lime green, orange, violet (assumption by Claude; yellow dropped as too close to lime and orange).
- Why: The user said: watch the colours, there should be good contrast values between them.
- Cost of change: low


## 2026-12-10 Confirmed assumptions: rules and feel of the game

- Type: assumption
- Phase: idea
- What: Wall bounces; bubbles cut off from the top fall and give bonus points; next bubble is previewed and only colours still on the field are dealt; a short aiming line; five neon colours (see the entry on colour contrast) and several filled rows at the start; a visible row timer that gets shorter; points per popped bubble, more for larger groups and fallen bubbles; pause by key or button and automatically in the background; a simple pop animation and no sound in version 1.
- Why: The user did not name these; Claude proposed them as the usual rules of the genre and the user confirmed the list.
- Cost of change: low

## 2026-12-10 Confirmed assumptions: controls, screen and browsers

- Type: assumption
- Phase: idea
- What: Desktop: aim with the mouse and click to fire, or arrow keys and space. Phone: drag to aim, lift to fire; the field fills the screen in portrait and stands centred in the same proportions on a desktop. Supported are current Chrome, Firefox and Safari on desktop, Safari on iPhone and Chrome on Android.
- Why: Follows from "playable on the phone"; the user confirmed the list.
- Cost of change: low

## 2026-12-10 Confirmed assumptions: surroundings of the game

- Type: assumption
- Phase: idea
- What: Texts in the game are English; the personal best is stored only in the browser of the device; all graphics are drawn by the game itself; no accounts, ads, tracking or multiplayer; symbols for colour-blind players, further languages and an installable app are not in version 1 but stay possible.
- Why: Claude proposed them for a small public game and the user confirmed the list.
- Cost of change: low


## 2026-12-10 Browser on desktop and phone

- Type: change
- Phase: idea
- What: The game runs as a web page on desktop browsers (mouse and/or keyboard) and on phones (touch, portrait); a standalone app is not part of it.
- Why: The user first chose desktop only and then said it should be playable on the phone after all.
- Cost of change: medium
- Replaces: 2026-12-10 Browser, desktop only


## 2026-12-10 Game is public

- Type: decision
- Phase: idea
- What: The game is meant for anyone on the web, so it is hosted and needs an explanation inside the game.
- Why: The user chose "public" over "only for me" and "friends".
- Cost of change: medium

## 2026-12-10 Endless mode with high score

- Type: decision
- Phase: idea
- What: A round is endless; rows keep coming, the round ends when the bubbles reach the cannon, and the player plays for points and a personal best.
- Why: The user chose it over "clear the field" and hand-built levels.
- Cost of change: medium

## 2026-12-10 Stack is Claude's choice

- Type: decision
- Phase: idea
- What: The user has no requirements for language, framework or tools; Claude chooses in Design and shows the choice.
- Why: The user answered "none, you decide".
- Cost of change: low

## 2026-12-10 Public GitHub repository, MIT, GitHub Pages

- Type: decision
- Phase: idea
- What: The code lives in a public GitHub repository under the MIT licence and the game is deployed to GitHub Pages automatically.
- Why: The user chose it over a private repository with separate hosting and over staying local.
- Cost of change: medium

## 2026-12-10 Target vision: small game plus special bubbles

- Type: decision
- Phase: idea
- What: The game stays a small, finished game; the only planned growth is special bubbles (bomb, rainbow joker, row clearer). An online leaderboard was not chosen.
- Why: The user picked "stays small" and "special bubbles".
- Cost of change: low

## 2026-12-10 First version is done when a full round is playable online

- Type: decision
- Phase: idea
- What: Version 1 is done when the public link works in Chrome, Firefox and Safari on a desktop, Safari on an iPhone and Chrome on an Android phone for a full round from start to game over with points, personal best, immediate restart, and the personal best surviving a reload. Sound is not required for version 1.
- Why: The user chose it over "local is enough" and over "also with sound and effects"; phones were added with the change to desktop and phone.
- Cost of change: low

## 2026-12-10 Name Cat-a-pult with a cat theme

- Type: decision
- Phase: idea
- What: The game is called "Cat-a-pult", the folder cat-a-pult-3 stays, and the cannon is a cat catapult combined with the neon look.
- Why: The user chose it over an abstract game and over another name.
- Cost of change: low
