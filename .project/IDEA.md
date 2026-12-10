# IDEA: Cat-a-pult

## Idea

A small bubble-shooter game on a vertical playing field. At the bottom sits
a "cannon" that shoots bubbles; at the top hang rows of bubbles, each row
shifted by half a bubble against the one above (internally every bubble is
a hexagon). The player controls the angle of the cannon and decides when to
fire. When three or more bubbles of the same colour are connected, they
pop. After a timer a new row comes in from the top. The bubble colours are
loud and neon-like.

## Problem

The user wants a small game of their own to play in the browser and to
share with anyone: a bubble shooter with a loud neon look and a cat as its
character. (Assumption: the motive is fun, there is no further problem
behind it.)

## Goals

1. A playable bubble shooter with the rules above.
2. A loud, neon look for the bubbles, with colours that are easy to tell
   apart: good contrast between the bubble colours and against the
   background.
3. A character of its own: the cannon is a cat catapult.
4. Anyone can open a link and play a full round without explanation from
   outside.

## Scope of the first version

- Vertical playing field with a hexagonal bubble grid (rows offset by half
  a bubble)
- Cannon at the bottom; the player sets the angle and fires
- Several colours; groups of three or more connected bubbles of one colour
  pop
- A timer adds a new row from the top
- Endless round: it ends when the bubbles reach the cannon; the player
  plays for points and a personal best (high score)
- The personal best survives a reload of the page
- Reloading or closing the page ends the round in progress; a new round
  starts, only the personal best is kept
- Immediate restart after game over
- A short explanation of controls and rules inside the game
- Cat theme: the cannon is a cat catapult
- Published under a public link

Rules and feel (assumptions by Claude, confirmed by the user on 2026-12-10):

- Shot bubbles bounce off the side walls
- Bubbles that lose their connection to the top fall down and give bonus
  points
- The next bubble is shown in advance; only colours still on the field are
  dealt
- Aiming with the mouse, click fires; alternatively arrow keys and space.
  On the phone: drag the finger to aim, lift it to fire
- The field fills a phone screen in portrait; on a desktop it stands
  centred in the same proportions
- A short aiming line shows the direction of the shot
- Five neon colours chosen for contrast with each other and with the dark
  background (starting point: pink, cyan, lime green, orange, violet;
  yellow dropped because it sits too close to lime and orange); the
  contrast is measured, not only judged by eye. The field starts with
  several filled rows
- The timer for the next row is visible and gets shorter as the round goes
  on
- Points per popped bubble, more for larger groups and for fallen bubbles
- Pause with a key or a button, and automatically when the tab or page goes
  to the background
- Popping has a simple animation; no sound in the first version
- Texts in the game are English
- The personal best is stored in the browser of the player only
- Graphics are drawn by the game itself, no bought or external artwork
- No accounts, no ads, no tracking

## Target vision (final scope)

The architecture is designed for this target vision; only the first version
is built for now.

- It stays a small, finished game: endless mode, points, personal best,
  sound and effects
- Special bubbles that add variety, such as a bomb, a rainbow joker or a
  row clearer

## Non-goals

- Accounts, ads, tracking
- Multiplayer

## Possible later (neither goal nor ruled out)

- A "clear the field" mode with rounds that get harder
- Hand-built levels
- A standalone app to install
- An online leaderboard
- Continuing an interrupted round after a reload
- Symbols on the bubbles for colour-blind players
- Further languages

## Constraints

- Runs as a web page in desktop browsers (mouse and/or keyboard) and on
  phones (touch, portrait)
- Current versions of Chrome, Firefox and Safari on desktop, Safari on
  iPhone and Chrome on Android
- Used by the public: anyone on the web who opens the page
- Public address: the standard GitHub Pages address of the account
  `webcodingcat`, https://webcodingcat.github.io/cat-a-pult-3/; a custom
  domain can be added later
- No requirements for language, framework or tools; Claude chooses

## Repository and publication

- Repository: public on GitHub under the MIT licence, as
  `webcodingcat/cat-a-pult-3`
- Publication: deployment to GitHub Pages, automatically; the playable
  game is what is published

## Documentation

- End users: players; a short explanation of controls and rules as help
  inside the game
- Players, outside the game: README.md of the repository is written for
  players only: what the game is, where to play it, how to play, with a
  screenshot of the game
- Developers: people who work on the public code; a separate developer
  document (setup, running, tests, build, structure, deployment), kept
  apart from the README

## Success criterion

The user opens the public link in Chrome, Firefox and Safari on a desktop,
in Safari on an iPhone and in Chrome on an Android phone, plays a round
from start to game over, sees points and personal best, can restart at
once, and the personal best is still there after reloading the page. The
help inside the game is reachable and explains controls and rules; the neon
look and the cat catapult are judged by eye by the user.

## In clarification

## Open for the SPEC

- Stack and build tooling
- Size of the field (columns, rows), speed of the shot, timer values and
  how they tighten
- Exact scoring
- How the cat catapult looks and moves
