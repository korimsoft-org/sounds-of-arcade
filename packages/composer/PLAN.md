# composer plan

Where the composer is heading, and the steps that get it there. It is updated as decisions are made and steps are done. The big picture is in the [root plan](../../PLAN.md).

## Goal

An app for writing the songs of arcade games, track by track: first the rhythm track, later bass and synth tracks with a harmonic helper. A song is saved as a JSON file and exported as a standard `.mid`.

## Step 1: the rhythm track

**Result:** a new web app, `packages/composer`, for building a drum beat in a grid, by clicking hits or dropping in patterns, hearing it loop, saving it, and exporting it as a standard `.mid` file.

Example: kick on beats 1 and 3, snare on 2 and 4, closed hi-hat on every eighth note, looping at 120 BPM in 4/4. The hi-hats on the beats are accented and the ones between them are ghost hits, so the beat does not sound mechanical.

### The track

- **Grid:** one line per drum, one column per sixteenth note. A click sets a hit, a second click removes it (see Dynamics). Beats and bars are marked.
- **Drums:** kick, snare, closed hi-hat, open hi-hat, low tom, crash. A click on a drum's name plays it alone.
- **Dynamics:** under **Velocity**, the toolbar and the pattern editor share three choices, **Accent**, **Normal** (on opening) and **Ghost** (a very quiet hit). A click on the grid places a hit of the chosen kind.
- Clicking a hit of another kind changes it to the chosen one; clicking one of the same kind removes it. How full a cell is shows how loud its hit is.
- **Fine-tuning:** a placed hit can be given any MIDI velocity from 1 to 127, by dragging up or down on it or with the arrow keys. The three choices are 120, 90 and 40. A fine-tuned hit counts as the kind it was placed as.
- Loudness changes the volume of the drum, not its tone, on the curve SoundFont players use: the square of the velocity, so a ghost hit at 40 has about a tenth of the full amplitude. It works the same inside patterns, so an accent in a pattern is heard in all its blocks, and it is exported to the `.mid`.
- **Time signature:** any whole top number from 2 up, over 2, 4, 8 or 16, such as 2/4, 7/8 or 15/8, for the whole track; 4/4 on opening. The grid redraws its bars: 16 columns in 4/4, 12 in 3/4 and 6/8.
- Changing it keeps each hit in its bar. From 4/4 to 3/4, hits on beat 4 are hidden, and they return if you switch back.
- **Tempo:** a number field, 40 to 240 beats per minute, 120 on opening. Over 8 or 16, a top number of 6, 9, 12, 15 and so on groups the notes in threes: a beat is three eighths in 6/8 and 15/8, three sixteenths in 6/16. In every other signature, such as 7/8, the tempo counts quarter notes.
- **Length:** 1 to 128 bars, 2 on opening, so the track can hold a whole song; the grid scrolls sideways. Shortening hides later hits in the same way. Only visible hits are played and exported.
- **Play / Stop:** plays the track with a moving playhead. Changed hits and tempo are heard while it plays. A closed hi-hat cuts off a ringing open one.
- **Start bar:** a click on a bar's number marks the bar Play starts from; while the track plays, it jumps there at once.
- **Loops:** two buttons, at most one on. **Loop song** (on when the app opens) goes on with bar 1 after the last bar. **Loop bars** repeats the marked bars: a drag over the bar numbers marks them, and so do a click on one number and a Shift-click on another. A drag does not make a playing track jump. With both off, the track plays to its end and stops.
- **Scrolling:** when the playhead leaves the view, the grid jumps so that its bar is at the left edge. Once the user scrolls away, the grid stays put until the next Play or a jump to another bar.
- **Placing a hit** plays its drum once, as loud as the hit, unless the track or a pattern plays.

### Patterns

- **What it is:** a pattern is a named piece of a track, any number of beats long, up to the beats of 128 bars. Beats are its only measure: a whole bar of 4/4 is 4 beats. It can start on any beat of a bar and go on over bar lines. Short ones are fills, long ones are whole beats, such as a verse beat and a chorus beat; both are in the same strip. Every track has its own patterns: here the drum track, later the bass and synth tracks in the same way.
- **Making one:** click **+** at the end of the strip, which opens an empty pattern as long as one bar of the song (4 beats in 4/4, 2 in 6/8), set its length and fill in a small grid like the track's; or mark a stretch of the track, bars by their numbers and beats by a drag or the arrow keys on the row of block names, and click **Save as pattern**, which also links those beats to it.
- **Using one:** drag it from the strip above its track. It snaps to beats, whatever its length, and the place it will cover lights up. Clicking the pattern and then the place does the same, also by keyboard; the pattern stays picked for more places until it is clicked again or Escape is pressed. The row of block names takes a picked pattern too. The other order works as well: after bars are marked by their numbers, a clicked pattern goes into them, one as long as one or more whole bars as often as it fits, any other once, at the start of the first bar. A line beside the strip says where the next click puts a pattern.
- **Linked:** every drop stays tied to its pattern and shows as a coloured block with the pattern's name. Editing the pattern changes all its blocks at once, also while playing.
- A click inside a block does not change single hits. Double-click, or the pencil beside the pattern's name in the strip, opens the pattern for editing, in a box that floats under the strip; **Unlink** turns that one block into ordinary hits. Blocks it lies on are unlinked with it, and so are the blocks of its pattern that it shortens: they would cover its hits otherwise.
- A drop **replaces** the ordinary hits it covers. Over part of a block of another pattern it lies on top: only its own hits sound there, the rest of the block below stays linked, and deleting the top block brings the covered part back. A block dropped over a whole block replaces it.
- Blocks of the **same** pattern never overlap: a drop half over one is refused, and filling marked bars skips that place. When a longer pattern or another time signature would make them overlap, each block ends where the next one of its pattern starts, and gets its length back when there is room again.
- **Moving one:** drag a block by its name. It moves by as many beats as the pointer and follows the rules of a drop: the new place lights up, the hits there are replaced, and the block then lies on top. The hits it replaced before do not return at its old place. One Undo takes back the move.
- The Delete key removes a selected block. A drop that would run past the end of the track is refused. **Undo** takes back the last changes.
- A pattern can be played alone and renamed, and its length can be changed. Its blocks stay where they start and change with it: a longer one lies over the ordinary hits after it, and over blocks of other patterns by the order they were placed in. What has no room, in the pattern or the song, is hidden and returns when there is room again. Deleting one that is in use turns its blocks into ordinary hits, so the beat sounds the same.
- A pattern fits every time signature with the same beat length as the one it was made in; the others grey it out for new drops. A pattern from 4/4 also works in 3/4, but not in 6/8. Where the notes are not grouped in threes, a pattern's beat is one note of the bottom number: one eighth in 7/8.
- After a change of the time signature, a block keeps its beats one after the other, also over the new bar lines; it is hidden as a whole while its bar has lost the beat it starts on.
- A new song starts with a few: basic beat, eighth hi-hats, snare fill, tom fill.

Example: a song of 16 bars is built from two patterns of 4 beats, "Verse" in bars 1 to 8 and "Chorus" in bars 9 to 16. The 1-beat pattern "Snare fill" lies on top of beat 4 of bars 8 and 16. Moving a kick in "Verse" changes bars 1 to 8 at once, and beat 4 of bar 8 still plays the fill.

### Triplets, quintuplets and 32nd notes

- **What they are:** a triplet is three evenly spaced hits, a quintuplet five, and a pair of 32nds two in the time of one cell, which is a sixteenth note. Each is a **split** of a piece of one drum's line, so the other drums keep their cells there.
- **Notes**, a choice beside **Velocity** in the toolbar and the pattern editor: **Single** (on opening), **32nds**, **Triplet**, **Quintuplet**.
- **Inserting one:** drag sideways over a drum's line, and the triplet or quintuplet takes the time of the cells dragged over, from one cell to the whole bar. A short drag that stays inside one cell gives one cell. The cells light up during the drag; letting go fills all its notes with hits of the picked velocity, and Escape cancels. It can start at any cell and go on over beats, but not over a bar line.
- **Inserting by a click:** a click without a drag, or Enter, inserts one as long as a beat, from the clicked cell. Where the bar has too few cells left, it takes the last ones of the bar. 32nds always split the one clicked cell into two.
- **Changing its length:** drag the right edge of a triplet or quintuplet, or press Shift with the left or right arrow key on one of its notes. It keeps its start, its notes and their velocities, which spread over the new length. It stops at the bar line, at a block and at the next split of its line. One Undo takes back the whole drag.
- **Removing one:** a click on it with the same Notes choice removes it; another choice removes it completely and inserts the new one from the clicked cell, or with Enter from the cell where the note starts.
- **Editing one:** with Single picked, its notes work like any other cells: a click adds or removes a hit, a drag or the arrow keys set its velocity.
- Ordinary hits under a split are hidden, and return when it is removed. One Undo takes back an insertion, and brings back a split it replaced.
- **Emptying one:** a split whose last hit is removed disappears.
- A split always lies inside one bar. One that no longer does after a change of the time signature, or that the song has no room for, is hidden, and returns when it fits again. So is one that a longer pattern grows over, even in part.
- A pattern placed over a split replaces it, as it does ordinary hits.
- **Zoom:** 1×, 2× or 4×, one setting in the toolbar for both the track and the pattern editor. It widens the columns of all drums together and keeps the height of the lines. At 1× a cell is 24 pixels wide, so the notes of a triplet in one cell are only 8 pixels wide; at 4× they are 32.

Example: for three quick snares in the last sixteenth of beat 1, pick Triplet and make a short drag inside the fourth snare cell of the beat. This is a 32nd-note triplet. Dragged over 2 cells it would be a sixteenth triplet, over 4 cells an eighth triplet.

### Saving

- **Song file:** a versioned JSON, like the soundmaker's, with the tracks, their patterns and the links. This is the file to open again to keep working.
- **Export:** a `.mid` with the plain hits, for games and other programs. MIDI has no links, so a `.mid` alone would lose the patterns.

### How it is built

- **Drum sounds come before the SoundFont work.** Drums are one-shot sounds, so WAVs are enough here; melodies will need the SoundFont writer and the player from the root plan.
- The six starter drums are soundmaker files, each JSON kept beside its WAV, so they can be opened in the soundmaker and improved or replaced.
- A hit holds its MIDI key (36 kick, 38 snare), bar, position in the bar and loudness. A pattern holds the same without the bar, and a block holds only its pattern and its place; the hits are worked out for playing and export.
- A split is stored apart from the ordinary hits: its MIDI key, bar, starting column, length in columns and notes. Each note is a hit with its loudness, or a rest: `{kind: 'hit', dynamic: 'normal', velocity: 90}` or `{kind: 'rest'}`. The number of notes says what it is: two are 32nds, three a triplet, five a quintuplet.
- Playback goes column by column, and a hit of a split can start partway through its column: the notes of a triplet over beat 1 in 4/4 fall at columns 0, 1.33 and 2.67. The hits of a column are sent in time order, so a closed hi-hat still cuts off an open one.
- Tracks and patterns are built for any instrument, not only drums, so a bass track can reuse the strip, the blocks and the links.
- Same stack as the soundmaker: Vite, React, Redux Toolkit. Hits are scheduled on the audio clock slightly ahead, so timing stays steady.

### Pull requests

1. **Empty app:** `packages/composer` with its README; AGENTS.md updated. Dev server on port 3000, beside the soundmaker's 5173. The theme and the page's title move from the soundmaker to `packages/ui`, which both apps use. Done.
2. **Grid:** drums, hits, dynamics, time signature, length, tempo and undo, still silent. The number field, the panel and the shared buttons and fields move from the soundmaker to `packages/ui`. Done.
3. **Sound:** the six drums, dynamics, Play / Stop, playhead. The sound is judged by ear in a preview. Done.
4. **Patterns, make and place:** the strip with the starter patterns, placing them by clicking or by keyboard, linked blocks that play, lie on top of each other and can be deleted. Done.
5. **Patterns, edit:** New pattern with its own small grid, double-click to edit, Save as pattern, rename, change the length, play alone, delete, Unlink. Done.
6. **Patterns, mark beats by keyboard:** the row of block names takes the focus; Enter marks the first beat of the bar, the arrow keys move the mark, and with Shift they change its length. Marks, patterns and blocks of beats go on over bar lines. Done.
7. **Patterns, drag and drop:** dragging a pattern from the strip, with the place it will cover lighting up. Done.
8. **Patterns, beats only:** the choice between beats and bars goes; the length of a pattern is a number of beats, and every pattern snaps to beats. The four starter patterns and Save as pattern count in beats too. Drag and drop then snaps to beats only as well. Done.
9. **Patterns, move blocks:** dragging a placed block to another beat. Done.
10. **Zoom:** 1×, 2× and 4× for the track and the pattern editor, with their blocks and the playhead. First, as the notes of a short split are too narrow to click without it. Done.
11. **Hits between columns:** the player can start a hit partway through its column, and sends the hits of a column in time order. Nothing changes for the user yet. Done.
12. **Notes and Length choices:** the two choices and their state, tested but not in the toolbar yet. The radio buttons in `packages/ui` learn to grey out options. Done.
13. **Triplets and quintuplets in the song:** the track holds splits: inserting, removing and playing them, changing their single notes, hiding those that do not fit, and replacing them when a pattern is placed over them. A split can hold any number of notes, so that 16 and 17 can be built in parallel. Nothing changes for the user yet. Needs 11. Done.
14. **Triplets and quintuplets on the page:** the two choices in the toolbar; inserting, editing and removing splits by clicking on the track. Save as pattern is greyed out while the marked piece holds one, so none is lost silently. Needs 12 and 13. Done.
15. **Length by dragging:** a drag over the cells of a line inserts a triplet or quintuplet of that length, and a drag of its right edge, or Shift and the arrow keys, changes it later. A click still inserts one of 1 beat. The **Length** choice in the toolbar goes, and with it the rule that greys out 2 cells in short beats. Before the patterns, so the pattern editor gets the drag at once and never the Length choice. Needs 14. About 27 files with tests.
16. **Triplets and quintuplets in patterns:** the same in the pattern editor, dragging included, in playing a pattern alone, in blocks and in Unlink, and Save as pattern takes them. Needs 15. About 26 files with tests.
17. **32nds:** the fourth Notes choice, on the track and in patterns. Needs 14; whichever of 16 and 17 is merged last also checks 32nds in patterns. Before the song file, so its first version already holds all splits. About 10 files with tests.
18. **Save, open and export:** the JSON song file, and the `.mid` with drums on channel 10, time signature, tempo and the loop markers `loopStart` / `loopEnd`. Checked by a save-and-reopen test and an independent MIDI parser. Needs 16 and 17.

### Not in this step

Patterns inside patterns, signature or tempo changes in the middle of a track, swing, triplets and quintuplets that go over a bar line, splits inside splits, the harmonic helper, opening a `.mid`, and the bass and synth tracks themselves. To decide when those come: whether a block can be shifted in pitch, such as one bass pattern played on A and then on F.

The bass and synth tracks also get dotted notes, held half as long again as the plain ones: a dotted eighth lasts three sixteenths. The drum track needs none, as a drum hit has no length: a hit in the first and the fourth cell of a beat already sounds like a dotted eighth and a sixteenth.
