# Cat-a-pult

A neon bubble shooter with a cat catapult. Glowing bubbles hang at the top
of the field; you aim the cat at the bottom, which turns its head with you and
shows a dotted line, and shoot new bubbles up from its cup. Pops and falls
are animated; with reduced motion set in your system they simply fade.

Play it: https://webcodingcat.github.io/cat-a-pult-3/

<a href="docs/screenshot.png"><img src="docs/screenshot.png" width="300" alt="The field with the score bar, pause and help buttons, five rows of bubbles, the dashed line and the cat"></a>

## How to play

The game opens on a start screen with "Play" and "Help". Press Play to begin.

Controls:

- Mouse: move to aim, click to shoot.
- Keyboard: Left and Right arrow turn the cannon, Space shoots.
- Touch: drag to aim, lift your finger to shoot.
- P or Escape pauses and resumes; H opens help; Enter starts a new round
  after game over. The buttons beside the status do the same.
- The game also pauses when the page is hidden: you switch to another tab
  or app, or minimise the window.

Rules:

- The aim stops at 10 and 170 degrees, so you cannot shoot flat or backwards.
  A shot while a bubble is still flying does nothing.
- A shot bounces off the left and right wall.
- It sticks where it touches the ceiling or another bubble and becomes part
  of the field.
- A bubble that joins two or more others of its colour makes a group of
  three or more, and the whole group pops: 10 points per bubble, plus 10 for
  every bubble beyond the third.
- Bubbles left with no connection to the ceiling fall: 20 points each.
- The small bubble beside the cannon is the next one you will get. The bar
  above the field shows your score, your best score and the seconds until the
  next row.
- When the timer runs out, a new row pushes in from the top. Rows come
  faster and faster, from every 20 seconds down to every 8.
- The game is over when a bubble reaches the dashed line near the bottom.
  Click or tap "Play again", or press Enter, to start a new round.
- Your best score is kept in this browser.

Working on the code? See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).
