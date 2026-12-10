# sounds-of-arcade

A synthesiser, a player and a soundmaker for arcade games, and a composer app that writes their songs. A pnpm monorepo: each module is its own package under `packages/` and builds as a standalone deliverable. Package manager: pnpm (version pinned in `packageManager` of the root `package.json`).

Packages:

- `packages/synth`: building blocks of the synthesiser (waveforms, oscillators, envelopes, seeded noise, 16-bit PCM, WAV). Published to npm later.
- `packages/soundmaker`: an app for designing sound effects, laid out like a synth. A web page for now (Vite, React); its README holds the goal, the steps towards it and how to run it.

From the root: `pnpm test` (Jest in every package, `*.test.ts` and `*.test.tsx` next to the code), `pnpm typecheck`, `pnpm lint`, `pnpm format`, `pnpm build` (each package's `dist/`, without its tests). Node runs the `.ts` files directly; imports end in `.ts` or `.tsx`.

Tests import `describe`, `it` and `expect` from `@jest/globals`. The synth's tests run in Node's environment, the soundmaker's in jsdom with Testing Library (`@testing-library/react`).

The synth's `package.json` exports `src/index.ts` under the `development` condition. The soundmaker's dev server, typecheck and tests read the synth's source through it, so a change in the synth shows without building it; `vite build` and published users get `dist/`.

Library code (everything in a package's `src/` except tests) runs in the browser too: no Node APIs such as `Buffer` or `fs`. The build (`tsconfig.build.json`, no Node types) fails if they are used.

## Changing main

Direct pushes to `main` are forbidden: every change goes through a pull request. CI (`.github/workflows/ci.yml`) and CodeQL (`.github/workflows/codeql.yml`) run on every pull request into `main`.

## Releasing

Not set up yet. Never bump `version` in a `package.json`, push `v*` tags or publish to npm yourself.
