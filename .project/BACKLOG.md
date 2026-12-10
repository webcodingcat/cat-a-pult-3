# BACKLOG

A parking lot: work worth a plan that no phase asked for. Nothing here
is scheduled by itself; `/wcc:project` takes chosen items into a backlog
phase. Every item states what goes wrong for whom and has a severity:
`security`, `data`, `bug`, `later` (a named later phase needs it) or
`minor` (a cosmetic finding the user wants to keep). Cleanups, rare cases
and taste do not go here; a finding that needs a change to REQUIREMENTS.md,
SPEC.md or ARCHITECTURE.md goes to "Open decisions" in STATUS.md. Items worked off or dropped
are deleted.

- [ ] <severity>: <component>: <what goes wrong for whom> (source: <phase> <plan> review)
- [ ] bug: input: on a laptop with both a touchscreen and a mouse, the first mouse click after a touch drag is ignored, so the cannon does not fire (source: phase 02 02-05 review)
- [ ] later: input: Enter anywhere on the page restarts and blocks the normal Enter action, so in phase 03 keyboard players could not press the Play, Resume, Help or Close buttons with Enter (source: phase 02 02-06 review)
