STATUS: MANUAL_CHECK

<!-- Allowed values: IDEA, IDEA_DONE, SPEC_REVIEW, READY, IN_PROGRESS, MANUAL_CHECK, BLOCKED, DONE -->

## Current state

<!-- One or two sentences per line; details belong in the phase folder. -->

- Milestone: 1
- Phase: -
- Base branch: wcc/milestone-1
- Last done: 04 Bubbles now glow in five clearly distinct neon colours, the shot comes from a small glowing cat catapult that turns with the aim and shows a dotted aiming line, and bubbles pop, fall and slide in with animations (a plain fade under reduced motion).
- Next: all phases of milestone 1 are built

## Open manual checks

<!-- Requirements verified as "manual" that the user still has to look at,
     one line each: "- UI-04 (03): <requirement>". The guide is in
     phases/<id>/CHECKS.md. /wcc:project walks through them at the end of the
     milestone. -->

- CTRL-07 (03): On a real phone the page neither scrolls, zooms nor reloads while the player drags to aim
- UI-05 (03): The game is playable and smooth on a real iPhone and Android phone and pauses when the player switches app or tab
- DOC-02 (03): The help view describes every control the game accepts and every rule that is built
- LOOK-02 (04): The bubbles look loud and neon-like
- LOOK-03 (04): The cannon is recognisably a cat catapult that turns with the aim, and an aiming line shows the direction of the shot
- LOOK-04 (04): Popping and falling bubbles are animated

## Open decisions

<!-- Questions only the user can answer: findings that would change
     REQUIREMENTS.md, SPEC.md or ARCHITECTURE.md, and wishes not yet taken
     up. One question each, with context, options and a recommendation.
     /wcc:project asks them before it builds and takes answers any
     time. -->

- Q1 (phase 04, verifier): Should the space below the cannon grow so the cat can be drawn larger?
  - Context: The field ends one bubble below the cannon spot and the cup bubble fills half of that, so the cat fits only as a small, flat face with ears, whiskers and paws under the cup. The verifier found the first, taller cat cut off at the bottom; it now fits but is small.
  - Options: 1. Keep the small cat as it is now. 2. Make the field a little taller below the cannon (the play area and the rules stay the same) so a larger cat with a body fits. 3. Move the cannon spot up, which shortens the play area.
  - Recommendation: 1 for this milestone, and decide after you have seen it on a phone (check LOOK-03); option 2 changes the field size other parts and tests rely on.
  - Affects: LOOK-03, ARCHITECTURE.md "core" (FIELD_HEIGHT, CANNON_Y), UI-SPEC.md "Cat catapult"

## If BLOCKED

- Reason: -
- Decision needed: -
