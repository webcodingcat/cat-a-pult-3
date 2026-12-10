# ROADMAP: Cat-a-pult

<!-- A milestone is a version: it ends with all end-to-end tests and a tag.
     A phase is a slice of it that runs and can be checked.
     /wcc:project inserts feedback phases (F1, ...) for reported bugs,
     backlog phases (B1, ...) for backlog items the user takes in, and further milestones before "Later".
     A finished phase shrinks to one line. -->

## Milestone 1: first version

- [ ] 01 Shooting on the field: walking skeleton including the test
      harness against the real browser engines (Chromium, Firefox, WebKit,
      phone emulation) and the deployment workflow.
      Requirements: GRID-01, GRID-02, GRID-03, CTRL-01, DEPLOY-01,
      DEPLOY-02.
      Success criteria:
      1. The page shows the field with rows of bubbles shifted by half a
         bubble and a cannon at the bottom.
      2. The player aims with the mouse and fires; the bubble bounces off
         the side walls and stays where it lands.
      3. The built game runs when opened under `/cat-a-pult-3/`.
      4. README.md tells players what the game is, with a screenshot;
         docs/DEVELOPMENT.md tells developers how to run, test and build
         it.
- [ ] 02 The complete rules and the personal best. Requirements: GRID-04,
      GRID-05, GRID-06, GRID-07, GRID-08, GRID-09, GRID-10, SCORE-01,
      SCORE-02, SCORE-03, CTRL-06, UI-01.
      Depends on: 01.
      Success criteria:
      1. Groups of three or more pop, cut-off bubbles fall, points go up.
      2. A visible countdown brings a new row from the top and gets
         shorter over time.
      3. The round ends when the bubbles reach the cannon, and a new round
         starts at once on request.
      4. The next bubble is shown in advance.
      5. The personal best is still there after a reload.
- [ ] 03 Controls and screen on desktop and phone. Requirements: CTRL-02,
      CTRL-03, CTRL-04, CTRL-05, CTRL-07, UI-02, UI-03, UI-04, UI-05.
      Depends on: 02.
      Success criteria:
      1. The game is playable with keyboard only and with touch only.
      2. On a phone the field fills the screen in portrait; on a desktop
         it stands centred.
      3. The game pauses on request and by itself in the background.
      4. A help view explains controls and rules.
- [ ] 04 Neon look and cat catapult. Requirements: LOOK-01, LOOK-02,
      LOOK-03, LOOK-04. Depends on: 03.
      Success criteria:
      1. Five glowing neon colours that are clearly distinguishable.
      2. The cannon is a cat catapult that turns with the aim.
      3. Bubbles pop and fall with an animation.

## Later

- Special bubbles (bomb, rainbow joker, row clearer)
- Sound and richer effects
