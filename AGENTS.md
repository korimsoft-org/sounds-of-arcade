# sounds-of-arcade

A synthesiser, a player and a soundmaker for arcade games, and a composer app that writes their songs. A pnpm monorepo: each module is its own package under `packages/` and builds as a standalone deliverable. Package manager: pnpm (version pinned in `packageManager` of the root `package.json`).

Packages:

- `packages/synth`: building blocks of the synthesiser (waveforms, oscillators, envelopes, seeded noise, the render of a sound into samples, 16-bit PCM, WAV). Published to npm later.
- `packages/soundmaker`: an app for designing sound effects, laid out like a synth. A web page for now (Vite, React, its state in Redux Toolkit); its README holds the goal, the steps towards it and how to run it.

From the root: `pnpm test` (Jest in every package, `*.test.ts` and `*.test.tsx` next to the code), `pnpm typecheck`, `pnpm lint`, `pnpm format`, `pnpm build` (each package's `dist/`, without its tests). Node runs the `.ts` files directly; imports end in `.ts` or `.tsx`.

Each package has its own `jest.config.ts`, which spreads the settings all packages share from the root `jest.base.ts` and adds its own, such as its test environment.

Tests import `describe`, `it` and `expect` from `@jest/globals`. The synth's tests run in Node's environment, the soundmaker's in jsdom with Testing Library (`@testing-library/react`).

The synth's `package.json` exports `src/index.ts` under the `development` condition. The soundmaker's dev server, typecheck and tests read the synth's source through it, so a change to the synth shows without building it; `vite build` and published users get `dist/`.

Math that more than one package or project needs, such as `clamp` (a number limited to a range) and interpolation, comes from Korimsoft's own library `korimsoft-korimath` (repository `korimsoft-org/korimath`): add a missing function there, not to one package or a copy in each. Korimsoft's libraries (`korimsoft-korimath`, `korimsoft-slizz`, `korimsoft-tyfun`) release every merged pull request to npm; `pnpm-workspace.yaml` exempts them from pnpm's minimum release age, so `pnpm update <name>` gets a new release at once. They are ES modules, so the root `jest.base.ts` lets `@swc/jest` turn them into CommonJS for Jest.

Library code (everything in a package's `src/` except tests) runs in the browser too: no Node APIs such as `Buffer` or `fs`. The build (`tsconfig.build.json`, no Node types) fails if they are used.

## Names

A boolean value (a field, a variable, a parameter) is named as a yes-or-no question: `isPlaying`, `isLooping`, `hasRelease`, not `playing` or `looping`. A prop that passes an HTML attribute on, such as `disabled`, keeps the attribute's name.

## Changing main

Direct pushes to `main` are forbidden: every change goes through a pull request. CI (`.github/workflows/ci.yml`) and CodeQL (`.github/workflows/codeql.yml`) run on every pull request into `main`.

## Releasing

Not set up yet. Never bump `version` in a `package.json`, push `v*` tags or publish to npm yourself.
