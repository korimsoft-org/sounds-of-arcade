# sounds-of-arcade

A synthesiser, a player and a soundmaker for arcade games, and a composer app that writes their songs. A pnpm monorepo: each module is its own package under `packages/` and builds as a standalone deliverable. Package manager: pnpm (version pinned in `packageManager` of the root `package.json`).

Packages:

- `packages/synth`: building blocks of the synthesiser (waveforms, oscillators, envelopes, seeded noise, the render of a sound into samples, the compressor, 16-bit PCM, WAV). Published to npm later.
- `packages/soundmaker`: an app for designing sound effects, laid out like a synth. A web page for now (Vite, React, its state in Redux Toolkit); its README says how to run it, its PLAN.md holds the goal and the steps towards it.
- `packages/composer`: an app for writing the songs, on the same stack as the soundmaker, with its own README and PLAN.md. So far the drum track: its grid, playing it with six drum sounds, and making, editing and placing patterns on it.
- `packages/ui`: what the look of the apps shares, the theme, the page's styles and React components. A style or component that both apps need goes here, not into a copy in each. The apps read its source; it has no build.

From the root: `pnpm test` (Jest in every package, `*.test.ts` and `*.test.tsx` next to the code), `pnpm typecheck`, `pnpm lint`, `pnpm format`, `pnpm build` (each package's `dist/`, without its tests). Node runs the `.ts` files directly; imports end in `.ts` or `.tsx`. `pnpm lint` runs Oxlint (`.oxlintrc.json`; its type-aware rules, such as no floating promises, run on TypeScript 7 through `oxlint-tsgolint`), then Prettier's check. Jest compiles with SWC (`@swc/jest`), which only removes types: `pnpm typecheck` (TypeScript 7) checks them.

Each package has its own `jest.config.ts`, which spreads the settings all packages share from the root `jest.base.ts`, or for a package with React components from `jest.react.ts` (jsdom, TSX, empty stylesheets), and adds its own.

Tests import `describe`, `it` and `expect` from `@jest/globals`. The synth's tests run in Node's environment, the soundmaker's, the composer's and the ui's in jsdom with Testing Library (`@testing-library/react`).

New and changed tests act with `userEvent` (`@testing-library/user-event`), not `fireEvent`, except for events it cannot send: scrolling, dragging and dropping files or tiles, a cancelled pointer, and submitting a form whose submit button is greyed out. The composer's tests find a cell of a grid by its row, bar and column with `getCell` and `clickCell` from `src/fixtures/hit-cells.ts`.

Code that only tests use, such as `aPattern` (a pattern to test with) or a fake audio output, goes in the package's `src/fixtures/`; `pnpm lint` fails if other code imports it.

The synth's `package.json` exports `src/index.ts` under the `development` condition. The soundmaker's dev server, typecheck and tests read the synth's source through it, so a change to the synth shows without building it; `vite build` and published users get `dist/`.

Components and hooks read the state with `useAppSelector`, never with `store.getState()`, also in event handlers and effects; `pnpm lint` refuses `useStore`. Code that runs later, such as a timer, reads a ref that the hook updates after every render (`useAudioPlayer` in the composer, `usePreviewPlayer` in the soundmaker). Tests may call `store.getState()`.

Math that more than one package or project needs, such as `clamp` (a number limited to a range) and interpolation, comes from Korimsoft's own library `korimsoft-korimath` (repository `korimsoft-org/korimath`): add a missing function there, not to one package or a copy in each. Korimsoft's libraries (`korimsoft-korimath`, `korimsoft-slizz`, `korimsoft-tyfun`) release every merged pull request to npm; `pnpm-workspace.yaml` exempts them from pnpm's minimum release age, so `pnpm update <name>` gets a new release at once. They are ES modules, so the root `jest.base.ts` lets `@swc/jest` turn them into CommonJS for Jest.

Library code (everything in a package's `src/` except tests) runs in the browser too: no Node APIs such as `Buffer` or `fs`. The synth's build (`packages/synth/tsconfig.build.json`, no Node types) fails if they are used; nothing catches them in the apps and the ui, as `vite build` does not type check and their `tsconfig.json` loads Node's types.

## Changing main

Direct pushes to `main` are forbidden: every change goes through a pull request. CI (`.github/workflows/ci.yml`) and CodeQL (`.github/workflows/codeql.yml`) run on every pull request into `main`.

## Releasing

Not set up yet. Never bump `version` in a `package.json`, push `v*` tags or publish to npm yourself.
