# composer

An app for writing the songs of arcade games. So far it holds the drum track, which it plays but does not save yet. Where it is heading, step by step: [PLAN.md](PLAN.md).

## Using it

- Pick **Accent**, **Normal** or **Ghost** and click the grid to place a hit of that loudness. A click on a hit of the picked kind removes it, on another kind changes it.
- Drag up or down on a hit, or press the up and down arrow keys on it, to set its MIDI velocity from 1 to 127. Pointing at a hit shows its velocity.
- A placed hit sounds once while the song is stopped. A click on a drum's name plays that drum alone.
- **Play** starts at the marked bar, and changes are heard while the song plays. The grid follows the playhead page by page; once you scroll away from it, it stays put until the next Play or a click on a bar's number.
- A click on a bar's number marks that bar, and jumps to it while the song plays. To mark several bars, drag over their numbers, or click the first and Shift-click the last.
- **Loop song** repeats the whole song, **Loop bars** the marked bars. With both off, the song stops at its end.
- The time signature, the tempo and the length are for the whole song. Hits that a shorter bar or song leaves no room for are hidden, and return when there is room again.
- **Undo** or Ctrl+Z (Cmd+Z on a Mac) takes back the last changes, one at a time.

## Changing a drum

Each drum in `src/drums/kit/` is a WAV beside the JSON file the soundmaker made it from. Open the JSON in the soundmaker, change the sound, export both files under the same name and put them in place of the old ones.

## Running it

- `pnpm --filter sounds-of-arcade-composer dev`: the dev server at http://localhost:3000/.
- `pnpm build` from the repo root: the app into `packages/composer/dist/`, which runs from any folder.
