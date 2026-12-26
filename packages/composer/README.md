# composer

An app for writing the songs of arcade games. So far it holds the grid of the drum track, still silent and without saving. Where it is heading, step by step: [PLAN.md](PLAN.md).

## Using it

- Pick **Accent**, **Normal** or **Ghost** and click the grid to place a hit of that loudness. A click on a hit of the picked kind removes it, on another kind changes it.
- Drag up or down on a hit, or press the up and down arrow keys on it, to set its MIDI velocity from 1 to 127. Pointing at a hit shows its velocity.
- The time signature, the tempo and the length are for the whole song. Hits that a shorter bar or song leaves no room for are hidden, and return when there is room again.
- **Undo** or Ctrl+Z (Cmd+Z on a Mac) takes back the last changes, one at a time.

## Running it

- `pnpm --filter sounds-of-arcade-composer dev`: the dev server at http://localhost:3000/.
- `pnpm build` from the repo root: the app into `packages/composer/dist/`, which runs from any folder.
