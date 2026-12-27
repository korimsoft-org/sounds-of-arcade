import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {aSteadyEnvelope} from '../fixtures/a-steady-envelope.ts';
import type {EnvelopeSettings} from '../envelope-box/settings.ts';
import {SampleRate} from '../sound/sampleRateSlice.ts';
import {
  type OscillatorSettings,
  initialSettings as initialOscillatorSettings,
} from '../oscillator-box/settings.ts';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type AppState, createAppStore} from '../store/store.ts';
import type {PreviewSound} from './preview-player.ts';
import {selectPlayback, selectPreviewSound} from './selectors.ts';

// Duty 1 keeps the square high the whole cycle, so every sample is the amplitude.
const steadyHigh: OscillatorSettings = {
  ...initialOscillatorSettings,
  wave: Wave.Square,
  duty: 1,
  length: 0.1,
};

const steadyLevel: EnvelopeSettings = aSteadyEnvelope({sustain: 1});

function stateWithAmplitude(amplitude: number): AppState {
  return createAppStore({
    rows: rowsOf([
      {
        ...openingRow('first'),
        oscillator: {...steadyHigh, amplitude},
        envelope: steadyLevel,
        level: 1,
        delay: 0,
      },
    ]),
    masterLevel: 1,
    sampleRate: SampleRate.Hz11025,
    playback: {isPlaying: true, isLooping: true, loopPause: 0.5},
  }).getState();
}

describe('selectPlayback', () => {
  it('reads whether the sound plays and loops, and the loop pause', () => {
    expect(selectPlayback(stateWithAmplitude(1))).toStrictEqual({
      isPlaying: true,
      isLooping: true,
      loopPause: 0.5,
    });
  });
});

describe('selectPreviewSound', () => {
  it('gives the rendered sound at its sample rate: 0.1 s at 11 025 Hz is 1103 samples', () => {
    const sound: PreviewSound = selectPreviewSound(stateWithAmplitude(1));

    expect([sound.samples.length, sound.sampleRate]).toStrictEqual([
      1103, 11025,
    ]);
  });

  it.each([
    {amplitude: 0.1, played: Math.fround(3277 / 32767)},
    {amplitude: 0.00001, played: 0},
  ])(
    'plays the 16-bit PCM of the sound: amplitude $amplitude is played as $played',
    ({amplitude, played}: {amplitude: number; played: number}) => {
      expect(selectPreviewSound(stateWithAmplitude(amplitude)).samples[0]).toBe(
        played,
      );
    },
  );

  it('keeps the same sound while neither box changes', () => {
    const state: AppState = stateWithAmplitude(1);

    expect(selectPreviewSound(state)).toBe(selectPreviewSound(state));
  });
});
