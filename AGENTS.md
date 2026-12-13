# sounds-of-arcade

A synthesiser, a player and a soundmaker for arcade games, and a composer app that writes their songs. A pnpm monorepo: each module is its own package under `packages/` and builds as a standalone deliverable. Package manager: pnpm (version pinned in `packageManager` of the root `package.json`).

Packages:

- `packages/shared`: helpers more than one package needs, such as `clamp` (a number limited to a range). Put general code here instead of into one package or a copy in each. Published to npm with the synth, which depends on it.
- `packages/synth`: building blocks of the synthesiser (waveforms, oscillators, envelopes, seeded noise, 16-bit PCM, WAV). Published to npm later.
- `packages/soundmaker`: an app for designing sound effects, laid out like a synth. A web page for now (Vite, React, its state in Redux Toolkit); its README holds the goal, the steps towards it and how to run it.

From the root: `pnpm test` (Jest in every package, `*.test.ts` and `*.test.tsx` next to the code), `pnpm typecheck`, `pnpm lint`, `pnpm format`, `pnpm build` (each package's `dist/`, without its tests). Node runs the `.ts` files directly; imports end in `.ts` or `.tsx`.

Each package has its own `jest.config.ts`, which spreads the settings all packages share from the root `jest.base.ts` and adds its own, such as its test environment.

Tests import `describe`, `it` and `expect` from `@jest/globals`. The shared package's and the synth's tests run in Node's environment, the soundmaker's in jsdom with Testing Library (`@testing-library/react`).

The shared package's and the synth's `package.json` export `src/index.ts` under the `development` condition. The synth's typecheck and tests read the shared package's source through it, and the soundmaker's dev server, typecheck and tests read both, so a change in either shows without building it; `vite build` and published users get `dist/`.

Library code (everything in a package's `src/` except tests) runs in the browser too: no Node APIs such as `Buffer` or `fs`. The build (`tsconfig.build.json`, no Node types) fails if they are used.

## Changing main

Direct pushes to `main` are forbidden: every change goes through a pull request. CI (`.github/workflows/ci.yml`) and CodeQL (`.github/workflows/codeql.yml`) run on every pull request into `main`.

## Releasing

Not set up yet. Never bump `version` in a `package.json`, push `v*` tags or publish to npm yourself.
