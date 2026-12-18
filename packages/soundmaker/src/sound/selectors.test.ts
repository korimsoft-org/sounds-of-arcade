import {describe, expect, it} from '@jest/globals';
import {Curve, Wave} from 'sounds-of-arcade-synth';
import {type EnvelopeSettings, SampleRate} from '../envelope-box/settings.ts';
import {
  type OscillatorSettings,
  initialSettings as initialOscillatorSettings,
} from '../oscillator-box/settings.ts';
import {initialPlayback} from '../play-preview/playbackSlice.ts';
import {initialExport} from '../save-export/exportSlice.ts';
import type {RootState} from '../store/store.ts';
import {selectRenderedSound, selectSoundPcm16} from './selectors.ts';

// Duty 1 keeps the square high the whole cycle, so the sound is the envelope times the amplitude.
const steadyHigh: OscillatorSettings = {
  ...initialOscillatorSettings,
  wave: Wave.Square,
  duty: 1,
  amplitude: 0.5,
};

const linearRiseAndFall: EnvelopeSettings = {
  attack: {seconds: 0.4, curve: Curve.Linear},
  decay: {seconds: 0, curve: Curve.Linear},
  sustain: 1,
  release: {seconds: 0.6, curve: Curve.Linear},
  gate: 0.4,
  sampleRate: SampleRate.Hz11025,
};

const state: RootState = {
  oscillator: steadyHigh,
  envelope: linearRiseAndFall,
  playback: initialPlayback,
  export: initialExport,
};

describe('selectRenderedSound', () => {
  it('renders the oscillator box times the envelope box at its sample rate: 1 s at 11 025 Hz is 11 025 samples', () => {
    expect(selectRenderedSound(state).length).toBe(11025);
  });

  it('shapes the oscillator by the envelope: amplitude 0.5 under a linear attack of 0.4 s is 0 at the start, 0.25 at 0.2 s (sample 2205) and 0.5 at 0.4 s (sample 4410)', () => {
    const samples: Float32Array = selectRenderedSound(state);

    expect(samples[0]).toBe(0);
    expect(samples[2205]).toBeCloseTo(0.25);
    expect(samples[4410]).toBeCloseTo(0.5);
  });

  it('renders again for another sample rate: 1 s at 22 050 Hz is 22 050 samples', () => {
    const at22050: Float32Array = selectRenderedSound({
      ...state,
      envelope: {...linearRiseAndFall, sampleRate: SampleRate.Hz22050},
    });

    expect(at22050.length).toBe(22050);
  });

  it('keeps the same samples while neither box changes', () => {
    expect(selectRenderedSound(state)).toBe(selectRenderedSound(state));
  });
});

describe('selectSoundPcm16', () => {
  it('turns the rendered sound into 16-bit samples, rounded: 0.25 at sample 2205 is 8192 (0.25 of 32 767, rounded)', () => {
    const pcm: Int16Array = selectSoundPcm16(state);

    expect([pcm.length, pcm[0], pcm[2205]]).toStrictEqual([11025, 0, 8192]);
  });
});
