# Plan

Where sounds-of-arcade is heading, and the steps that get it there. Each package keeps its own detailed steps in its own PLAN.md; this file holds the big picture. It is updated as decisions are made and steps are done.

## Goal

Sound and music for arcade games, made in three stages:

1. **Sounds.** The synth, through the soundmaker app, makes two things: a bank of sound effects for games (a jump, a coin, an explosion), and a standard instrument set for the composer: drums, one bass, two synths and a few effects.
2. **Songs.** The composer app writes songs with that instrument set. A harmonic helper hints at what comes next: the notes that fit the current chord, and the chords that usually follow it.
3. **Games.** The finished song is exported to files a game plays.

The sound to aim for is that of the SNES and early DOS PCs: instruments built from short samples, with echo or reverb. FM synthesis, the sound of the AdLib card, may come later.

## Formats

Standard formats wherever one exists, so that other tools can open what the project makes.

| What | Format | Made by | Used by |
|---|---|---|---|
| Sound effect | 16-bit PCM mono WAV, one file per effect | synth, through the soundmaker | games, directly |
| Instrument set | SoundFont 2 (`.sf2`) | synth, through the soundmaker | composer (live preview), player |
| Song, to keep working on | Versioned JSON, with the patterns and their links | composer | composer |
| Song, finished | Standard MIDI file (`.mid`), exported | composer | player |

### Instruments in the SoundFont

- **Pitched instruments** (bass, synths) have one sample per octave. The player shifts the pitch of a sample by playing it faster or slower; within half an octave of its root key this sounds right, further away it turns harsh (up) or dull (down). The soundmaker renders all the octaves from one design.
- Each pitched sample loops a whole number of wave cycles, so a held note does not click. The sample's pitch correction makes up for the rounding: a cycle of 100 samples at 44.1 kHz is 441 Hz, played as A4 with a correction of −4 cents.
- The volume envelope of a pitched instrument lives in the SoundFont, not in the sample, so notes of any length sustain and fade correctly.
- **Drums and effects** are one-shot samples, one per key, played at their own pitch. Their envelope is part of the sample.
- Presets use the General MIDI numbers, so a song sounds roughly right in other programs too: drums on channel 10 (36 kick, 38 snare, 42 closed hi-hat), the bass as program 39 (Synth Bass 1), the synths as programs 81 and 82 (Square Lead, Saw Lead).

### What an exported song holds

Everything is a standard MIDI event, so the `.mid` stays a plain MIDI file:

- the notes, tempo and instrument changes;
- the key, as a key signature event (A minor);
- the chords, as marker events at each change (`Am` at bar 1, `F` at bar 2), which the harmonic helper reads;
- the loop, as the markers `loopStart` and `loopEnd`, since games loop their music and MIDI has no standard loop.

### Playing

[SpessaSynth](https://github.com/spessasus/spessasynth_lib) plays `.mid` with `.sf2` in the browser: in the composer's preview and in games. It is written in TypeScript, has no dependencies and is licensed Apache-2.0 (to check in its license file before it is added).

## Packages

Math the packages share, such as clamping a number to a range, comes from Korimsoft's library `korimsoft-korimath` on npm.

- `packages/synth`: the building blocks of sound, and the writers for WAV and SoundFont files. Runs in the browser.
- `packages/soundmaker`: the app for designing sound effects and instruments.
- `packages/player` (to come): plays a song with an instrument set in a game, follows the loop markers, starts, stops and switches songs.
- `packages/composer`: the app for writing songs, with the harmonic helper to come.
- `packages/ui`: the theme and the React components the apps share.

## Steps

Each step is one or more pull requests.

1. **Sound effects.** The soundmaker designs a sound effect and exports it as a WAV. Its steps are in [the soundmaker's plan](packages/soundmaker/PLAN.md).
2. **Looping tones.** The synth renders a tone at a given root key that loops a whole number of cycles, and works out its pitch correction.
3. **SoundFont writer.** `toSf2` in the synth, next to `toWav`: writes samples, instruments (key ranges, envelopes, loops) and presets (bank and program numbers).
4. **Instruments in the soundmaker.** Design a pitched instrument and export it with one sample per octave, design a drum kit with one sound per key, and export the standard set as one `.sf2`.
5. **Player.** A new package that plays a `.mid` with a `.sf2` through SpessaSynth, looping between the loop markers.
6. **Composer.** A new app, using the standard set, that saves songs as JSON and exports `.mid` with the key and chord markers. It starts with the rhythm track, ahead of steps 2 to 5, because drums are one-shot sounds and plain WAVs are enough for them; the piano-roll editor for the melodies runs over the player. Its steps are in [the composer's plan](packages/composer/PLAN.md).
7. **Harmonic helper.** In the composer: the chord tones and the scale highlighted while placing notes, and the usual next chords suggested.
8. **Export for games.** The song and its instrument set as files a game loads with the player.

## Tests: from `fireEvent` to `userEvent`

Testing Library advises `userEvent` over `fireEvent`: it sends every event a real click or key press causes, and does nothing on a disabled button. The tests of the composer's pattern editing use it already. 39 test files and fixtures still call `fireEvent`; 36 of them move over, in one pull request per package:

1. **composer**, 9 files: `PlayerProvider`, `PlayControls`, `DynamicChoice`, `BarNumber`, `PatternBlocks`, `SongSettings`, `LineName`, `UndoButton` and `use-drag`.
2. **ui**, 4 files: `NumberField`, `RadioChoice`, `Switch` and `use-window-key-down`.
3. **soundmaker**, 23 files, after adding `@testing-library/user-event` to it. First the shared fixture `type-into.ts`, whose callers then have to await it, then the rest folder by folder.

What changes in a test:

- A click, a double-click, a key and a hover become `await userEvent.click`, `dblClick`, `keyboard` and `hover`; a drag with the pointer becomes one `userEvent.pointer` call.
- A changed field becomes `clear` and `type`, which sends one change per character. A test that counts changes needs a look.
- Leaving a field becomes `userEvent.tab()`, and choosing a file `userEvent.upload`.

What stays on `fireEvent`, as `userEvent` has no equivalent: scrolling (`TrackGrid`, `VirtualRow`), dragging and dropping files and tiles (`FileDropArea`, and those events in `App`, `ToolTile` and `ToolTarget` of the soundmaker), and a cancelled pointer (`use-drag`).

## Open questions

- Do games play music live (`.mid` + `.sf2` through the player), or as audio rendered by the composer (OGG or WAV)? Live keeps files small and lets a game change the music while it runs; rendered audio needs no player library. The composer could offer both.
- Echo in the style of the SNES: SoundFont files only say how much reverb a note gets, and the player brings its own reverb. A real echo would be an effect after the player.
- FM instruments in the style of the AdLib: not possible in a SoundFont; they would need an FM oscillator in the synth and their own instrument type.
