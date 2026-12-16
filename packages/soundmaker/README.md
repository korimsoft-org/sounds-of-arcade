# soundmaker

An app for designing sound effects for arcade games. So far it has the oscillator box and the waveform plot: this file holds the goal and the steps towards it.

## Running it

- `pnpm --filter sounds-of-arcade-soundmaker dev`: the dev server at http://localhost:5173/. It reads the synth's source, so the synth needs no build first.
- `pnpm build` from the repo root: the synth, then the app into `packages/soundmaker/dist/`, which runs from any folder.

## Goal

A desktop app laid out like a hardware synth. The signal flows from top to bottom through these blocks:

1. **Oscillator box**: pick the wave (sine, triangle, sawtooth, square) and set its frequency, amplitude, and phase or duty cycle (duty for the square). It is tweaked with sliders or knobs. Its waveform plot, at the bottom of the box, shows what it produces.
2. **Envelope box**: attack, decay, sustain and release (ADSR), and the gate length.
3. **Result plot**: the oscillator signal shaped by the envelope. These are exactly the samples that are played and exported.
4. **Play** for a live preview, **save** the design as a versioned JSON config to open again later, and **export** to a 16-bit PCM WAV, which games play.

The building blocks of the sound (oscillator, envelope) live in the synth package (`packages/synth`), which also writes the WAV.

## Steps

Each step is one pull request. This list is updated as the steps are done.

1. Rename the noisemaker to soundmaker and write down this goal. Done.
2. Oscillator in the synth package. Done.
3. App shell with the oscillator box and the waveform plot, in three pull requests:
   1. Preparation: Jest for the whole repo, the synth read from its source during development, and an empty soundmaker app. Done.
   2. The oscillator box, holding an oscillator of the synth. Done.
      - **Wave**: sine, triangle, sawtooth or square.
      - **Frequency**: a slider and a number field that follow each other. The slider is linear or logarithmic, by a switch, and its lower and upper bounds are set anywhere from 20 Hz to 20 kHz. The frequency always stays within the bounds: narrowing them past it pulls it to the nearest bound (440 Hz becomes 300 Hz when the upper bound is set to 300 Hz), and a typed value outside them is pulled in the same way.
      - **Amplitude**: a slider from 0 to 1.
      - **Phase**: a slider from 0 to 1 cycle, for every wave.
      - **Duty**: a slider from 0 to 1, shown only while the square is picked (0.5 is an even square, 0.125 a thin pulse).
      - On opening: a sine at 440 Hz, amplitude 1, phase 0, duty 0.5, on a logarithmic slider from 20 Hz to 4000 Hz.
   3. The waveform plot, at the bottom of the oscillator box: two cycles of the oscillator's wave, whatever its frequency, redrawn as the box changes. A change of frequency does not change the plot; wave, amplitude, phase and duty do. Done.
4. ADSR envelope in the synth package: a signal that gives the envelope's level, from 0 to 1, at every second of the sound. It replaces the synth's envelope helpers taken from freefall (`attack`, `powerDecay`, `exponentialDecay`, `swell`). Done.
   - **Attack**: seconds to rise from 0 to 1. With 0 the sound starts at 1.
   - **Decay**: seconds to fall from 1 to the sustain level.
   - **Sustain**: the level held after the decay, from 0 to 1.
   - **Release**: seconds to fall from the level the sound has when the gate closes down to 0.
   - **Gate length**: seconds from the start until the release begins, like a key held down. A gate that closes during the attack or the decay starts the release at once, from the level reached so far (attack 0.1 s, gate 0.05 s: the release starts from 0.5 on a linear attack). The sound lasts the gate length plus the release, and the envelope is 0 after that.
   - **Curve**: attack, decay and release are each linear or exponential. A linear stage changes at an even pace. An exponential stage changes fast at first and slowly towards its end, and still reaches its target at the end of the stage.
   - The attack, decay, sustain level and release have the same meaning as a SoundFont 2 instrument's volume envelope, so the composer can later reuse them for its instruments. There the player holds each note as long as the song says, and the gate length is not used.
5. Envelope box and result plot. The synth multiplies the oscillator's signal by the envelope and renders it at a sample rate into the samples that are plotted, played and exported.
6. Play preview.
7. Export to JSON and WAV.

## Later

- Several oscillators mixed into one sound.
- Noise.
- Pitch slide and vibrato.
- Drive: a modifier that amplifies and clips a signal. Drive 1 leaves a sine as it is, a large drive turns it into a square.
- Low-pass filter.
- Loading a saved config.
- Knobs instead of sliders.
- A desktop app built with Tauri, with native save and open dialogs. Until then the app is a web page, and exports are browser downloads.
