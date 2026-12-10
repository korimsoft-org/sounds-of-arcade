# soundmaker

An app for designing sound effects for arcade games. Nothing is built yet: this file holds the goal and the steps towards it.

## Goal

A desktop app laid out like a hardware synth. The signal flows from top to bottom through these blocks:

1. **Oscillator box**: pick the wave (sine, triangle, sawtooth, square) and set its frequency, amplitude, and phase or duty cycle (duty for the square). It is tweaked with sliders or knobs.
2. **Waveform plot**: shows what the oscillator box produces.
3. **Envelope box**: attack, decay, sustain and release (ADSR), and the note length.
4. **Result plot**: the oscillator signal shaped by the envelope. These are exactly the samples that are played and exported.
5. **Play** for a live preview, and **export** to a versioned JSON config, which games and the player can render, and to a 16-bit PCM WAV.

The building blocks of the sound (oscillator, envelope) live in the synth package (`packages/synth`), so the player can render the same configs in a game.

## Steps

Each step is one pull request. This list is updated as the steps are done.

1. Rename the noisemaker to soundmaker and write down this goal.
2. Oscillator in the synth package. Done.
3. App shell with the oscillator box and the waveform plot.
4. ADSR envelope in the synth package.
5. Envelope box and result plot.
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
