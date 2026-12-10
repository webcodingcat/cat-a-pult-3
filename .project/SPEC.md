# SPEC: Cat-a-pult

Goals and non-goals are in IDEA.md, the requirements in REQUIREMENTS.md.

## Stack

- TypeScript 7.0.2, strict
- Vite 8.4.2 (dev server and build; `base: '/cat-a-pult-3/'`)
- Rendering: HTML Canvas 2D without an engine; HUD and overlays are DOM
  elements
- Vitest 5.1.2 for the rules (environment `node`)
- Playwright 1.65.2 for end-to-end tests: Chromium, Firefox, WebKit and
  phone emulation, against `vite preview` under the base path
- Biome 2.6.10 for lint and format (typescript-eslint 8.75.0 does not
  accept TypeScript 7); style: two spaces, single quotes
- Node.js 24 (the LTS line before the newest, chosen by the user because
  it is installed; pinned in `.nvmrc` and in the workflows), npm
- Package name: `cat-a-pult`

(reasoning and sources in DECISIONS.md)

## Game parameters

Start values; they live in `src/core/config.ts` and may be tuned after the
manual check without changing a requirement.

- Field: 10 columns; the round ends when a bubble occupies row 13 (the
  fourteenth row); the field is 10.5 bubbles wide and 16 bubbles high
  including the area of the catapult
- Start: 5 filled rows, random colours
- Aim: between 10 and 170 degrees; arrow keys turn 90 degrees per second
- Shot: 18 bubble diameters per second; fixed time step 1/120 s
- Row timer: 20 s at the start, 0.5 s shorter after every added row, not
  below 8 s
- Points: 10 per popped bubble, plus 10 for every bubble beyond the third
  in a group; 20 per fallen bubble

## References

- Vite static deploy guide: https://vite.dev/guide/static-deploy.html,
  section "GitHub Pages", settles the deployment workflow and the action
  pins
- Playwright clock: https://playwright.dev/docs/clock, settles how timer
  and animation frames are driven in end-to-end tests

## Accounts and secrets

- GitHub organisation `webcodingcat`: login of `gh` (active account, a
  member of the organisation), for creating the repository, pushing and
  enabling Pages. No secret in the repository.

## Machine prerequisites

- Elevated rights (administrator, root): none
- Node.js 24 (the machine has 24.6.0)
- Playwright browsers (`npx playwright install`)
- For the manual checks: an iPhone with Safari and an Android phone with
  Chrome

## Repository

- Host: https://github.com/webcodingcat/cat-a-pult-3, public; the user
  makes it public themselves
- Tool: `gh` logged in with the scopes repo and workflow
- Licence: MIT
- CI: `.github/workflows/ci.yml`, on pushes to `main` and
  `wcc/milestone-*` and on pull requests: lint, type check, unit tests,
  build; end-to-end tests stay local

## Release

- Version tag: `vX.Y.Z`; next version: minor per milestone, starting with
  `v0.1.0`, the user confirms
- Remote: `origin`, git@github.com:webcodingcat/cat-a-pult-3.git
- Tools: `gh` logged in with the scopes repo and workflow
- Before the tag: CI green on the pushed commit (`gh run list --branch
  main --limit 1`)
- Before the first release: the user makes the repository public, then
  Pages is switched to the source GitHub Actions (`gh api -X POST
  repos/webcodingcat/cat-a-pult-3/pages -f build_type=workflow`); on the
  free plan Pages cannot be enabled for a private repository
- The push to `main` starts: the workflow `deploy.yml`, which builds the
  game and deploys it to GitHub Pages; its actions are pinned to the
  commits of the Vite guide's sample
- Notes: the message of the annotated tag (`gh release create
  --notes-from-tag`)
- Done when: `gh run list --workflow deploy.yml --limit 1` shows success
  and https://webcodingcat.github.io/cat-a-pult-3/ serves the game

## Documentation

- D1 Help inside the game (start screen and pause), for players, covers
  controls and rules
- D2 README.md, for players only: what the game is, the public link, how
  to play (controls and rules in short), and a screenshot of the game
  (`docs/screenshot.png`). No setup, build or code content; its last line
  points to D3.
- D3 docs/DEVELOPMENT.md, for developers: setup, npm scripts, running,
  tests (unit and end-to-end), build, structure of the code, how the
  deployment works, how the screenshot is refreshed
- The screenshot is taken by `npm run screenshot` (a Playwright script
  against the built game with a fixed seed, phone-sized portrait view)
  and refreshed at the close of every phase.
