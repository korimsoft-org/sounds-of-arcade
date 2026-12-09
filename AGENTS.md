# sounds-of-arcade

A synthesiser, a player and a noisemaker for arcade games, and a composer app that writes their songs. A pnpm monorepo: each module is its own package under `packages/` and builds as a standalone deliverable. Package manager: pnpm (version pinned in `packageManager` of the root `package.json`).

There are no packages yet. Once there are, `pnpm -r test` and `pnpm -r run build` run every package's tests and build.

## Changing main

Direct pushes to `main` are forbidden: every change goes through a pull request. CI (`.github/workflows/ci.yml`) and CodeQL (`.github/workflows/codeql.yml`) run on every pull request into `main`.

## Releasing

Not set up yet. Never bump `version` in a `package.json`, push `v*` tags or publish to npm yourself.
