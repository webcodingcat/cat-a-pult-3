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

## 2026-12-10 README screenshot shown 300 pixels wide, linked to full size

- Type: assumption
- Phase: phase F1
- What: README.md embeds the screenshot as an image 300 pixels wide (height by proportion) inside a link to docs/screenshot.png, with the same alternative text and at the same place.
- Why: The user confirmed 300 pixels; the full-width image filled several screen heights on GitHub.
- Cost of change: low

## 2026-12-10 Screenshot file and its refresh stay unchanged

- Type: assumption
- Phase: phase F1
- What: docs/screenshot.png and `npm run screenshot` stay as they are; only the README markup sets the display size, so a refreshed screenshot keeps it.
- Why: The finding allows the file to stay, and fixing the size in the markup survives every refresh.
- Cost of change: low

## 2026-12-10 Screenshot display size checked by hand under DOC-03

- Type: assumption
- Phase: phase F1
- What: The display size gets no automated test; it is a manual check of DOC-03, while the existing DOC-04 test keeps checking that the image and its link resolve.
- Why: How GitHub renders the image can only be seen there, and DOC-03 is already a manual requirement.
- Cost of change: low

## 2026-12-10 Cat is a flat face under the cup

- Type: decision
- Phase: phase 04
- What: The cat is drawn as a wide, flat head with ears, eyes, whiskers and paws below the cup bubble, without a body.
- Why: The field ends one bubble below the cannon spot, so a taller cat was clipped and covered by the cup bubble.
- Cost of change: low

## 2026-12-10 Death line stays dashed pink with animated bubbles

- Type: decision
- Phase: phase 04
- What: Popped and fallen bubbles are animated (LOOK-04) instead of vanishing at once; the death line stays dashed pink.
- Why: Phase 04 adds the animations the earlier placeholder waited for.
- Cost of change: low
- Replaces: 2026-12-10 Popped and fallen bubbles vanish until the animations

## 2026-12-10 Neon look replaces the placeholder look

- Type: decision
- Phase: phase 04
- What: Bubbles are glowing neon sprites and the cannon is a cat catapult with a dotted aiming line, as UI-SPEC.md describes.
- Why: Phase 04 builds LOOK-01 to LOOK-04, which the placeholder stood in for.
- Cost of change: low
- Replaces: 2026-12-10 Placeholder look until phase 04

## 2026-12-10 Static field cached offscreen, only bubbles slide

- Type: decision
- Phase: phase 04
- What: The renderer caches background, field bubbles, border and death line offscreen and draws them with one image per frame, repainted only when rows, parity or size change; during a row slide only the bubble layer moves, under a fixed frame.
- Why: Drawing the glowing bubbles every frame was too slow on phones and timed out end-to-end tests, and sliding the whole field made the death line jump.
- Cost of change: low

## 2026-12-10 Next-bubble glow takes its colour from the HUD

- Type: decision
- Phase: phase 04
- What: The HUD sets the text colour of the next-bubble element along with its background, so its CSS glow can use that colour.
- Why: A CSS shadow cannot read the background colour.
- Cost of change: low

## 2026-12-10 LOOK-01 test checks the colour formulas against reference values

- Type: decision
- Phase: phase 04
- What: The palette test also checks colour distance and contrast against black and white, a colour against itself and the UI-SPEC.md values (27.5 green/amber, 3.6 violet).
- Why: Without reference values a wrong formula could still pass the threshold check.
- Cost of change: low

## 2026-12-10 Cat and animation plans run one after another

- Type: decision
- Phase: phase 04
- What: Plans 04-03 (cat) and 04-04 (animations) run in sequence and are reviewed separately.
- Why: Both edit renderer.ts, and together they are about 400 lines.
- Cost of change: low

## 2026-12-10 No end-to-end tests for the neon look

- Type: decision
- Phase: phase 04
- What: Phase 04 adds no end-to-end tests; LOOK-02 to LOOK-04 are checked manually.
- Why: No end-to-end test reads canvas pixels, and the look is judged by eye.
- Cost of change: low

## 2026-12-10 Catapult arm and cat head follow the aim

- Type: assumption
- Phase: phase 04
- What: The catapult arm points exactly where the player aims; the cat's head turns the same way but at most about 30 degrees.
- Why: The requirements and UI-SPEC.md leave this open; the planner chose the simplest reading.
- Cost of change: low

## 2026-12-10 Cat drawn at the cannon spot in every view

- Type: assumption
- Phase: phase 04
- What: The cat sits at the cannon spot below the death line, about one and a half bubbles wide, and is drawn in start, play, pause and game over.
- Why: The requirements and UI-SPEC.md leave this open; the planner chose the simplest reading.
- Cost of change: low

## 2026-12-10 Aiming line only while a bubble is ready

- Type: assumption
- Phase: phase 04
- What: The dotted aiming line shows only while a bubble sits in the cup; it is hidden while a shot flies and after game over.
- Why: The requirements and UI-SPEC.md leave this open; the planner chose the simplest reading.
- Cost of change: low

## 2026-12-10 Flying shot looks like field bubbles

- Type: assumption
- Phase: phase 04
- What: The flying shot uses the same glowing bubble look as the bubbles on the field.
- Why: The requirements and UI-SPEC.md leave this open; the planner chose the simplest reading.
- Cost of change: low

## 2026-12-10 Next-bubble preview glows through page styling

- Type: assumption
- Phase: phase 04
- What: The next-bubble preview stays a page element and gets the same glow through page styling.
- Why: The requirements and UI-SPEC.md leave this open; the planner chose the simplest reading.
- Cost of change: low

## 2026-12-10 Fallen bubbles drop with gravity

- Type: assumption
- Phase: phase 04
- What: Fallen bubbles drop straight down from rest with gravity, fade out passing the cat's area and are gone by the field bottom in well under a second.
- Why: The requirements and UI-SPEC.md leave this open; the planner chose the simplest reading.
- Cost of change: low

## 2026-12-10 Animations finish during pause, cleared on a new round

- Type: assumption
- Phase: phase 04
- What: Pop and fall animations already running finish even when the game pauses; a new round starts without leftover animations.
- Why: The requirements and UI-SPEC.md leave this open; the planner chose the simplest reading.
- Cost of change: low

## 2026-12-10 New row slides the field down

- Type: assumption
- Phase: phase 04
- What: A new row slides the field down by one row within 0.15 s; with reduced motion the new row only fades in.
- Why: The requirements and UI-SPEC.md leave this open; the planner chose the simplest reading.
- Cost of change: low

## 2026-12-10 Reduced motion fades popped bubbles in place

- Type: assumption
- Phase: phase 04
- What: With reduced motion, popped and fallen bubbles fade out in place within 0.2 s instead of scaling or dropping.
- Why: The requirements and UI-SPEC.md leave this open; the planner chose the simplest reading.
- Cost of change: low

## 2026-12-10 Faint glowing field border

- Type: assumption
- Phase: phase 04
- What: The field gets a thin, faint glowing border in the secondary text colour; the dashed pink death line stays.
- Why: The requirements and UI-SPEC.md leave this open; the planner chose the simplest reading.
- Cost of change: low

## 2026-12-10 Page opens on a start view

- Type: decision
- Phase: phase 03
- What: The page opens on a start view with status Ready and the round begins with Play; Play again still starts a new round at once.
- Why: The start view lets the player read the controls before the field moves, and a restart should stay immediate.
- Cost of change: low

## 2026-12-10 Pause and help keys

- Type: decision
- Phase: phase 03
- What: P and Escape toggle the pause and close the help view, H opens the help, and help opened during a round pauses it so Close leads to the Pause view.
- Why: One key for pause on every keyboard plus the common Escape, and a round never runs on unseen behind the help.
- Cost of change: low

## 2026-12-10 Keys on focused buttons and held keys

- Type: decision
- Phase: phase 03
- What: Space and Enter pressed while a button has focus are left to that button (P, Escape and H still act), closing an overlay drops the focus, a held key does not repeat a shot, and of two held arrows the last pressed wins.
- Why: Buttons stay usable by keyboard and one press means one shot.
- Cost of change: low

## 2026-12-10 Touch aims on finger down

- Type: decision
- Phase: phase 03
- What: A touch aims as soon as the finger goes down, a cancelled touch does not fire, a mouse press after a touch is not ignored, and the long-press menu on the canvas is suppressed.
- Why: Aiming follows the finger at once and laptops with both touchscreen and mouse keep working.
- Cost of change: low

## 2026-12-10 Layout sized from the page area

- Type: decision
- Phase: phase 03
- What: The 9:16 column is sized in code from the inner size of the page area measured with a ResizeObserver, the canvas takes the column width in field proportions and the score bar the rest; phone gestures are blocked by CSS (touch-action, overscroll-behavior, callout and highlight), not by user-scalable=no.
- Why: iOS ignores user-scalable=no, and whether window resize fires when the address bar moves is unproven, while a ResizeObserver sees every change.
- Cost of change: low

## 2026-12-10 Which browsers test which controls

- Type: decision
- Phase: phase 03
- What: Keyboard control and the P key are tested in the desktop browsers only, touch control in the phone projects only, and the layout in all five.
- Why: Each control is tested where players use it.
- Cost of change: low

## 2026-12-10 README screenshot shows a running round

- Type: decision
- Phase: phase 03
- What: The README screenshot is taken after pressing Play.
- Why: Since the start view comes first, the screenshot would otherwise show no field in play.
- Cost of change: low

<!-- Entries follow below this line, newest first. -->

## 2026-12-10 Release v0.1.0 ordered with the README check still open

- Type: approval
- Phase: feedback
- What: Milestone 1 is merged into main and published as v0.1.0 although the manual check DOC-03 of phase F1 (README screenshot size and readability) has no answer yet; the check stays open and its phase folder is kept.
- Why: The user said: publish it as soon as F1 is done.
- Cost of change: low


## 2026-12-10 The cat stays a small face under the cup

- Type: decision
- Phase: feedback
- What: The cat catapult stays as built: a small flat cat face with ears, whiskers and paws under the cup; the field is not made taller and the cannon is not moved (answers Q1).
- Why: The user checked LOOK-03, found the catapult fitting and said: leave the cat as it is.
- Cost of change: low


## 2026-12-10 No start screen before phase 03

- Type: decision
- Phase: phase 02
- What: The page opens straight into a round with the status "Playing"; the start, help and pause views and their buttons come in phase 03.
- Why: Those belong to UI-02 and CTRL-04, which phase 03 builds.
- Cost of change: low

## 2026-12-10 Score bar above the canvas until the full layout

- Type: decision
- Phase: phase 02
- What: Score, best, row timer and status sit in a row above the canvas, which fits into the height left below it; the full phone and desktop layout comes in phase 03.
- Why: UI-03 is phase 03, and UI-01 only needs the values visible.
- Cost of change: low

## 2026-12-10 Row timer shows whole seconds rounded up

- Type: decision
- Phase: phase 02
- What: The row timer shows the remaining time in whole seconds rounded up and turns pink in its last three seconds.
- Why: It is the simplest reading of the whole seconds in ARCHITECTURE.md; the pink is set in UI-SPEC.md.
- Cost of change: low

## 2026-12-10 Next bubble is a page element beside the cannon

- Type: decision
- Phase: phase 02
- What: The next bubble is a half-size circle laid over the canvas beside the cannon as a page element with `data-testid="next"` and its colour name; the canvas does not draw it.
- Why: It satisfies both UI-SPEC.md (beside the cat) and the page interface in ARCHITECTURE.md (visible, with a test id).
- Cost of change: low

## 2026-12-10 Best shown during a round changes only at game over

- Type: decision
- Phase: phase 02
- What: The best shown during a round is the stored best and is updated only at game over.
- Why: SCORE-02 says the best is updated at game over.
- Cost of change: low

## 2026-12-10 Points for groups and fallen bubbles

- Type: decision
- Phase: phase 02
- What: A popped group of n bubbles scores 10n + 10(n − 3) points (3 give 30, 5 give 70), and each fallen bubble gives 20.
- Why: It is the literal reading of "Game parameters" in SPEC.md.
- Cost of change: low

## 2026-12-10 Round end is checked after a landing is resolved and after each new row

- Type: decision
- Phase: phase 02
- What: Whether a bubble has reached the death line is checked after a landing's pops and falls are resolved and after every added row, so a shot into the last row that pops its group does not end the round.
- Why: Checking before the pops would end rounds the player has just saved.
- Cost of change: low

## 2026-12-10 New rows use all five colours

- Type: decision
- Phase: phase 02
- What: New rows are full and take their colours from all five; only the bubble on the catapult and the next one are limited to colours on the field.
- Why: GRID-10 governs only the bubbles dealt to the player.
- Cost of change: low

## 2026-12-10 Player's bubbles are dealt again when their colour leaves the field

- Type: decision
- Phase: phase 02
- What: After every landing and every added row, the bubble on the catapult and the next one get a new colour if theirs is no longer on the field, and the player sees the preview change.
- Why: It is the simplest way to keep GRID-10 true at every moment.
- Cost of change: low

## 2026-12-10 Play again continues the random sequence

- Type: decision
- Phase: phase 02
- What: "Play again" starts the next round with the random sequence of the finished one, so with `?seed=` in the address later rounds are reproducible too.
- Why: It follows the decision that the URL parameter seed fixes the random numbers of a round.
- Cost of change: medium

## 2026-12-10 Enter restarts only after game over

- Type: decision
- Phase: phase 02
- What: Enter restarts only on the game-over view, and the "Play again" button takes the focus when that view opens.
- Why: ARCHITECTURE.md sets Enter for the restart, and UI-SPEC.md gives the focus to the first button.
- Cost of change: low

## 2026-12-10 Shared core test helpers

- Type: decision
- Phase: phase 02
- What: The core test helpers that build fields live in one shared file of the core and are imported by all core tests.
- Why: CLAUDE.md says shared helpers are used, not copied.
- Cost of change: low

## 2026-12-10 Canvas aria-label format

- Type: decision
- Phase: phase 01
- What: The canvas aria-label reads "Field: <n> bubbles, lowest row <r>" with r counted from 1 at the top, or "Field: 0 bubbles" when empty.
- Why: The end-to-end tests read the field state from it without hooks into the game.
- Cost of change: medium

## 2026-12-10 Derived geometry values live in config

- Type: decision
- Phase: phase 01
- What: config also holds WALL_LEFT, WALL_RIGHT, ROW_HEIGHT, CANNON_X, CANNON_Y, SHOT_SPEED and START_ROWS next to the SPEC parameters.
- Why: Core, render, input and the tests take the geometry from one place.
- Cost of change: low

## 2026-12-10 Scaffold placeholder tests removed

- Type: decision
- Phase: phase 01
- What: src/core/config.test.ts and e2e/smoke.spec.ts are deleted; the DEPLOY-01 test replaces the smoke test.
- Why: The first only checked a constant and the second is superseded.
- Cost of change: low

## 2026-12-10 Screenshot spec kept apart from the e2e suite

- Type: decision
- Phase: phase 01
- What: The README screenshot spec lives in e2e-screenshot/ with playwright.screenshot.config.ts and runs only with npm run screenshot.
- Why: npm run test:e2e must never rewrite docs/screenshot.png.
- Cost of change: low

## 2026-12-10 CTRL-01 tested on desktop browsers only

- Type: decision
- Phase: phase 01
- What: The CTRL-01 end-to-end test runs in the three desktop projects; DEPLOY-01 runs in all five.
- Why: The requirement is about the desktop mouse.
- Cost of change: low

## 2026-12-10 Phase 01 opens straight into a round

- Type: assumption
- Phase: phase 01
- What: The page opens straight into a round with 5 filled rows of random colours, without start screen, score, row timer or status text until phases 02 and 03.
- Why: The roadmap leaves it open for phase 01 and this is the simplest version that fits the requirements.
- Cost of change: low

## 2026-12-10 Phase 01 shots stick without popping

- Type: assumption
- Phase: phase 01
- What: After a shot lands nothing pops or falls until phase 02; the bubble stays and the next bubble is ready at once.
- Why: The roadmap leaves it open for phase 01 and this is the simplest version that fits the requirements.
- Cost of change: low

## 2026-12-10 Phase 01 deals bubbles from all five colours

- Type: assumption
- Phase: phase 01
- What: Current and next bubble are dealt from all five colours and the next bubble is not shown until phase 02.
- Why: The roadmap leaves it open for phase 01 and this is the simplest version that fits the requirements.
- Cost of change: low

## 2026-12-10 Phase 01 has no round end

- Type: assumption
- Phase: phase 01
- What: No round ends in phase 01; the player reloads the page to start over.
- Why: The roadmap leaves it open for phase 01 and this is the simplest version that fits the requirements.
- Cost of change: low

## 2026-12-10 Mouse aim is clamped to 10 to 170 degrees

- Type: assumption
- Phase: phase 01
- What: Moving the mouse turns the cannon towards the pointer, and pointing below or far to the side holds the aim at the 10 or 170 degree limit.
- Why: The roadmap leaves it open for phase 01 and this is the simplest version that fits the requirements.
- Cost of change: low

## 2026-12-10 A click aims at its spot, then fires

- Type: assumption
- Phase: phase 01
- What: A click first aims at the clicked spot and then fires, so a click without moving the mouse still shoots where it points.
- Why: The roadmap leaves it open for phase 01 and this is the simplest version that fits the requirements.
- Cost of change: low

## 2026-12-10 Clicks during a flight are ignored

- Type: assumption
- Phase: phase 01
- What: A click while a bubble is still flying does nothing.
- Why: The roadmap leaves it open for phase 01 and this is the simplest version that fits the requirements.
- Cost of change: low

## 2026-12-10 Field drawn in its own proportions, centred

- Type: assumption
- Phase: phase 01
- What: The field is drawn in its own proportions of 10.5 by 16 bubbles, as large as fits the window and centred, until phase 03 settles the layout.
- Why: The roadmap leaves it open for phase 01 and this is the simplest version that fits the requirements.
- Cost of change: low

## 2026-12-10 README describes only what exists

- Type: assumption
- Phase: phase 01
- What: The README describes the neon bubble shooter, the public link, mouse aim and click to fire, bounce and stick, shows the screenshot and points to docs/DEVELOPMENT.md.
- Why: The roadmap leaves it open for phase 01 and this is the simplest version that fits the requirements.
- Cost of change: low

## 2026-12-10 Screenshot with seed 1 in phone portrait

- Type: assumption
- Phase: phase 01
- What: The README screenshot uses seed 1 in a phone-sized portrait view before the first shot.
- Why: The roadmap leaves it open for phase 01 and this is the simplest version that fits the requirements.
- Cost of change: low

## 2026-12-10 Deploy runs on push to main and by hand

- Type: assumption
- Phase: phase 01
- What: The deploy workflow runs on every push to main and can also be started by hand from the Actions tab.
- Why: The roadmap leaves it open for phase 01 and this is the simplest version that fits the requirements.
- Cost of change: low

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
