# UI-SPEC: Cat-a-pult

Binding rules for everything the user sees. Whoever builds user interface
follows them and invents nothing on top. What is missing here is added before
it is built.

## Foundation

- Component library or design system: own components, plain HTML and CSS
  around one canvas
- Reference: none

## Colours

- Background of page and field: `#0B0B1A`
- Bubble colours, in the order of `Color` 0 to 4:
  - pink `#FF1F8E`
  - cyan `#00D9FF`
  - green `#4DFF3A`
  - amber `#FFA800`
  - violet `#7A3CFF`
- Minimum colour distance (requirement LOOK-01): every pair of bubble
  colours is at least 25 apart, measured as the Euclidean distance in
  OKLab times 100 (this palette: smallest pair 27.5, green and amber);
  every bubble colour has a WCAG contrast ratio of at least 3:1 against
  the background (this palette: smallest 3.6, violet).
- Text: `#F2F2FF`; secondary text: `#A0A0C8`; accent for buttons, the
  aiming line and focus rings: cyan `#00D9FF`; danger (death line, timer
  in its last three seconds): pink `#FF1F8E`
- Light and dark mode: dark only

## Neon look

- A bubble is a filled circle in its colour with a lighter highlight at
  the top left and a soft glow of the same colour around it, slightly
  larger than the bubble. Sprites are rendered once per colour and
  reused; no per-frame blur.
- The field has a thin glowing border in secondary text colour at low
  opacity; the death line is a dashed pink line.

## Cat catapult

- Drawn in code from simple shapes: a cat's head with two pointed ears,
  eyes and whiskers sits at the base; its paws hold a catapult arm with a
  cup that carries the current bubble. Arm and head turn with the aim.
  Outline in text colour with a cyan glow, fill in the background colour.
- The next bubble rests beside the cat at half size.
- The aiming line is a dotted cyan line, three bubble diameters long,
  from the cup in the direction of the shot.

## Typography

- System UI font stack (`system-ui, -apple-system, "Segoe UI", Roboto,
  sans-serif`); numbers in the HUD tabular. Sizes: HUD 16 px, overlay
  heading 28 px, body 16 px, small print 13 px

## Spacing and grid

- Base unit: 4 px, steps used: 4, 8, 16, 24
- The game column has the aspect ratio 9:16 and is as large as fits into
  the viewport (`100dvh`, safe areas respected), at most 480 px wide,
  centred horizontally; the HUD is a row above the canvas inside the
  column. No breakpoints.

## Building blocks

- Button: pill shape, 44 px high at least, cyan outline with glow, text
  colour; hover and focus fill it at low opacity; focus shows a 2 px ring.
- HUD item: small label in secondary text above the value.
- Overlay: covers the canvas with the background colour at 85 % opacity,
  content centred: heading, text, buttons below each other.
- Icon button (pause, help): 44 px square in the HUD, same style as
  button.

## Views

- Start: overlay with the title "Cat-a-pult", the personal best, buttons
  `Play` and `Help`.
- Round: HUD with score, best, row timer, buttons pause and help; canvas
  with field, death line, cat catapult, next bubble.
- Pause: overlay "Paused" with `Resume` and `Help`.
- Help: overlay with the rules in at most six short lines and the controls
  for mouse, keyboard and touch; `Close` returns to where it was opened.
- Game over: overlay "Game over" with the score, the personal best, a
  note when it is a new best, button `Play again`.

## Behaviour

- Loading, empty states and errors: the game needs no network after
  loading; there is no loading state. Blocked storage shows nothing.
- Animations: a popped bubble scales up and fades within 0.2 s; fallen
  bubbles drop with gravity and fade below the field; a new row slides in
  within 0.15 s. With `prefers-reduced-motion` they are shortened to a
  fade.
- Keyboard and accessibility: every button is reachable with Tab and has
  a visible focus ring; the status text is an `aria-live` region; opening
  an overlay moves focus to its first button.
- Touch: `touch-action: none` on the canvas, no text selection, no
  overscroll.

## Language of the interface

- English, short and friendly, no form of address needed
