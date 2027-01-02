# composer

An app for writing the songs of arcade games. So far it holds the drum track, which it plays but does not save yet. Where it is heading, step by step: [PLAN.md](PLAN.md).

## Using it

- Pick **Accent**, **Normal** or **Ghost** and click the grid to place a hit of that loudness. A click on a hit of the picked kind removes it, on another kind changes it.
- Drag up or down on a hit, or press the up and down arrow keys on it, to set its MIDI velocity from 1 to 127. Pointing at a hit shows its velocity.
- **Zoom** makes the cells of the track and of the pattern editor 2 or 4 times as wide, and no higher. The left edge of the grid stays at the same place in the song.
- A **pattern** is a named piece of a beat, any number of beats long. Drag one from the strip above the grid to the place where it goes. It can start on any beat and go on over bar lines; the place it will cover lights up, in red where it does not fit. Hold it near the left or right edge to scroll the grid. Let go to place it, or press Escape to cancel.
- Or click a pattern and then its place on the grid. The row of block names above the drums works as a place too. The pattern stays picked for more places until you click it again or press Escape. With the keyboard, pick it with Enter, Tab to a cell and press Enter, or to the row of block names, where Enter puts it at the start of the bar.
- Or mark the bars first, by their numbers, and then click a pattern: one as long as one or more whole bars goes into them as often as it fits, any other once, at the start of the first bar. The bars stay marked for the next pattern until you press Escape, place a hit or start to drag a pattern, which goes only where you drop it. The line beside the strip says where the next click puts a pattern, or that there is no room for the one you clicked in the marked bars.
- A pattern on the grid is a coloured **block** with its name above it. It replaces the hits it covers. On part of a block of another pattern it lies on top, and only its own hits sound there. Two blocks of the same pattern never overlap: a place half over one is red, and filling marked bars skips it. Drag a block by its name to move it to another beat, by the same rules as a drop from the strip; it stays where it was if you let go where it does not fit, or press Escape. Click a block and press Delete to remove it.
- A pattern fits every time signature with beats as long as those of the one it was made in: one from 4/4 also works in 3/4, but not in 6/8. The patterns that do not fit are greyed out. The four patterns a song starts with are made in 4/4.
- **+** at the end of the strip makes a new, empty pattern as long as one bar of the song. Its grid opens under the strip: set its length and fill it in.
- **Save as pattern** makes a pattern of the marked piece of the track and links it there. Mark bars by their numbers, or any number of beats, also over bar lines, by a click or a drag on the empty row of block names. With the keyboard, Tab to that row and press Enter to mark the first beat of the bar; the left and right arrow keys move the mark, and with Shift they make it longer or shorter. It takes all hits heard there, also those of blocks.
- To edit a pattern, double-click one of its blocks, or click the pencil beside its name in the strip. The editor opens under the strip, over the track. Every block of the pattern changes with it, also while the song plays. There you can also pick the **Velocity** of new hits (accent, normal or ghost), the same choice as in the toolbar, rename the pattern, repeat it alone with the play button, or delete it with the trashcan; the X, or a click outside the editor, closes it; the buttons and fields at the top, such as Play and Undo, leave it open. Its length can be changed too, to any number of beats, up to those of 128 bars: blocks stay where they start and get longer or shorter with it. A longer block covers what comes after it, but ends where the next block of the same pattern starts, and gets its length back when there is room again. Hits that a shorter pattern leaves no room for are hidden, and return when it is longer again.
- **Unlink** turns the selected block into ordinary hits. If it lies on other blocks, those are unlinked with it, and so are blocks of the same pattern right before it that it had shortened, so the beat sounds the same. Deleting a pattern does this to all its blocks.
- A placed hit sounds once, unless the song or a pattern plays. A click on a drum's name plays that drum alone.
- **Play** starts at the marked bar, and changes are heard while the song plays. The grid follows the playhead page by page; it holds still while you drag a pattern, and once you scroll away from it, it stays put until the next Play or a click on a bar's number.
- A click on a bar's number marks that bar, and jumps to it while the song plays. To mark several bars, drag over their numbers, or click the first and Shift-click the last.
- **Loop song** repeats the whole song, **Loop bars** the marked bars. With both off, the song stops at its end.
- The time signature, the tempo and the length are for the whole song. Hits that a shorter bar or song leaves no room for are hidden, and return when there is room again. A block goes on in the next bar instead: a 2-beat fill on beats 3 and 4 of 4/4 plays in 3/4 on beat 3 and on beat 1 of the next bar. Only when the beat it starts on is gone is the whole block hidden. If its pattern is deleted while it is hidden, hits that went on into the next bar do not return.
- **Undo** or Ctrl+Z (Cmd+Z on a Mac) takes back the last changes, one at a time.

## Changing a drum

Each drum in `src/drums/kit/` is a WAV beside the JSON file the soundmaker made it from. Open the JSON in the soundmaker, change the sound, export both files under the same name and put them in place of the old ones.

## Running it

- `pnpm --filter sounds-of-arcade-composer dev`: the dev server at http://localhost:3000/.
- `pnpm build` from the repo root: the app into `packages/composer/dist/`, which runs from any folder.
