import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {initialSettings as initialEnvelopeSettings} from '../../envelope-box/settings.ts';
import {initialSettings} from '../settings.ts';
import {initialPlayback} from '../../play-preview/playbackSlice.ts';
import {initialExport} from '../../save-export/exportSlice.ts';
import type {RootState} from '../../store/store.ts';
import {selectWaveformSamples} from './selectors.ts';

const sine: RootState = {
  oscillator: {...initialSettings, wave: Wave.Sine, amplitude: 1, phase: 0},
  envelope: initialEnvelopeSettings,
  playback: initialPlayback,
  export: initialExport,
};

describe('selectWaveformSamples', () => {
  it('samples two cycles of the oscillator wave: a sine at amplitude 1 starts at 0 and peaks at 1 a quarter cycle in (index 50)', () => {
    const samples: number[] = selectWaveformSamples(sine);

    expect([samples[0], samples[50]]).toStrictEqual([0, 1]);
  });

  it('gives the same samples when only the frequency changes, from 440 Hz to 880 Hz', () => {
    const at440: number[] = selectWaveformSamples({
      ...sine,
      oscillator: {...sine.oscillator, frequency: 440},
    });
    const at880: number[] = selectWaveformSamples({
      ...sine,
      oscillator: {...sine.oscillator, frequency: 880},
    });

    expect(at880).toStrictEqual(at440);
  });

  it('follows the amplitude: a sine at amplitude 0.5 peaks at 0.5', () => {
    const samples: number[] = selectWaveformSamples({
      ...sine,
      oscillator: {...sine.oscillator, amplitude: 0.5},
    });

    expect(samples[50]).toBe(0.5);
  });

  it('follows the seed of the noise: seed 2 draws other levels than seed 1', () => {
    const noise: RootState = {
      ...sine,
      oscillator: {...sine.oscillator, wave: Wave.Noise, seed: 1},
    };

    expect(
      selectWaveformSamples({
        ...noise,
        oscillator: {...noise.oscillator, seed: 2},
      }),
    ).not.toStrictEqual(selectWaveformSamples(noise));
  });
});
