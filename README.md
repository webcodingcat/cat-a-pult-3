# Cat-a-pult

A neon bubble shooter with a cat catapult. Colourful bubbles hang at the top
of the field; you shoot new ones up from the cannon at the bottom.

Play it: https://webcodingcat.github.io/cat-a-pult-3/

![The field with the score bar, five rows of bubbles, the death line and the cannon](docs/screenshot.png)

## How to play

- Move the mouse to turn the cannon towards the pointer. The aim stops at
  10 and 170 degrees, so you cannot shoot flat or backwards.
- Click to fire. The cannon aims at the clicked spot and shoots the bubble it
  carries. A click while a bubble is still flying does nothing.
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
