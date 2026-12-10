# sounds-of-arcade

A synthesiser, a player and a soundmaker for arcade games, and a composer app that writes their songs. A pnpm monorepo: each module is its own package under `packages/` and builds as a standalone deliverable. Package manager: pnpm (version pinned in `packageManager` of the root `package.json`).

Packages:

- `packages/synth`: building blocks of the synthesiser (waveforms, oscillators, envelopes, seeded noise, 16-bit PCM, WAV). Published to npm later.
- `packages/soundmaker`: an app for designing sound effects, laid out like a synth. Not built yet: its README holds the goal and the steps towards it.

From the root: `pnpm test` (Node's test runner, `*.test.ts` next to the code), `pnpm typecheck`, `pnpm lint`, `pnpm format`, `pnpm build` (each package's `dist/`, without its tests). Node runs the `.ts` files directly; imports end in `.ts`.

Library code (everything in a package's `src/` except tests) runs in the browser too: no Node APIs such as `Buffer` or `fs`. The build (`tsconfig.build.json`, no Node types) fails if they are used.

## Changing main

Direct pushes to `main` are forbidden: every change goes through a pull request. CI (`.github/workflows/ci.yml`) and CodeQL (`.github/workflows/codeql.yml`) run on every pull request into `main`.

## Releasing

Not set up yet. Never bump `version` in a `package.json`, push `v*` tags or publish to npm yourself.
