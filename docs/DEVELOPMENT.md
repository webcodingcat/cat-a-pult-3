# Developing Cat-a-pult

This document is for people who work on the code. Players find everything
they need in the [README](../README.md).

## Prerequisites and setup

- Node.js 24 (see `.nvmrc`) with npm
- git

```sh
npm ci
npx playwright install   # browsers for the end-to-end tests
```

No administrator rights, accounts or secrets are needed.

## Commands

| Command             | What it does                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`       | Starts the development server with live reload                                                                     |
| `npm run build`     | Checks the types and builds the game into `dist/`                                                                  |
| `npm run preview`   | Serves the built game at http://localhost:4173/cat-a-pult-3/                                                       |
| `npm run typecheck` | Checks the types without building                                                                                  |
| `npm run lint`      | Checks code style and common mistakes with Biome                                                                   |
| `npm run format`    | Fixes formatting and what Biome can fix safely                                                                     |
| `npm test`          | Runs the unit tests with Vitest                                                                                    |
| `npm run test:e2e`  | Builds the game and runs the end-to-end tests with Playwright in Chromium, Firefox, WebKit and two emulated phones |
