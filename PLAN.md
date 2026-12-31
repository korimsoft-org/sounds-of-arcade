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

## Refactoring: no `store.getState()` in the apps

Three places still use it. Each becomes a hook that reads with `useAppSelector`.

Code that runs later (a timer, a loaded file) needs the newest value, not the one from when it started. So each hook selects the value, and either keeps it in a ref that is updated after every render, or acts in an effect.

### 1. Composer: the player becomes a hook

- `playback/player.ts` (`createPlayer(store, createOutput)`) becomes `playback/useAudioPlayer.ts` (`useAudioPlayer(createOutput)`). Only `PlayerProvider` calls it; `usePlayer()` and the components that use it stay as they are.
- It selects the playing part, the jump count, the route, the seconds per column and the hits, and keeps them in one ref for the timers. The hits need a new memoized selector in `playback/selectors.ts` that gives the hits of any column.
- Play, Stop and a click on a bar only dispatch. An effect on the playing part and the jump count then starts or silences the sound. The sounds still load in the click itself, as browsers may block audio otherwise.
- `song-player.ts` and `drum-machine.ts` do not change. The returned player keeps its identity, so a song edit does not redraw its users.

Example: you place a snare while the song plays. The provider renders, the ref gets the new hits, and the next column plays the snare.

### 2. Soundmaker: the play preview

- `usePreviewPlayer` selects the sound, Loop and the pause into a ref. An effect on Loop tells the player that it was switched, after the new value is rendered.
- `preview-player.ts` does not change.

Example: you switch Loop off during the last round. The effect runs with Loop off, and the queued round is dropped.

### 3. Soundmaker: opening a file

- `useOpenFiles` puts the read file in local state. An effect then checks `useAppSelector(selectHasUnsavedChanges)` and either opens the sound or asks first.

Example: you type a number and drop a file. The number is saved, the hook renders with "unsaved changes", and the question appears.

### 4. Keep it out

- Delete `useAppStore` from both `store/hooks.ts`.
- Let `pnpm lint` refuse `useStore` from `react-redux` (`no-restricted-imports` in `.oxlintrc.json`), and add the rule to `AGENTS.md`.
- Tests keep `store.getState()`: they check the state from outside React.

### Tests, written first

- `player.test.ts` becomes `useAudioPlayer.test.tsx` with the same cases, plus: Play again restarts, and a song edit keeps the same player object.
- `usePreviewPlayer`: Loop switched on and off while it plays. `useOpenFiles`: a half-typed number counts as an unsaved change.
- Then lint, typecheck, tests, build, and listening to both apps in Chromium: play, stop, jump, loop, edit while playing.

### Size and order

- About 10 files without tests, in one pull request of its own. No new behaviour.
- Commits: composer player, play preview, opening a file, then the lint rule.
- Main risk: sound now starts and stops one render later, a few milliseconds. If that is audible, the approach is reconsidered before merging.

## Open questions

- Do games play music live (`.mid` + `.sf2` through the player), or as audio rendered by the composer (OGG or WAV)? Live keeps files small and lets a game change the music while it runs; rendered audio needs no player library. The composer could offer both.
- Echo in the style of the SNES: SoundFont files only say how much reverb a note gets, and the player brings its own reverb. A real echo would be an effect after the player.
- FM instruments in the style of the AdLib: not possible in a SoundFont; they would need an FM oscillator in the synth and their own instrument type.
