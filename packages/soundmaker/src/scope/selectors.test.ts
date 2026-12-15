import {describe, expect, it} from '@jest/globals';
import {Wave} from 'sounds-of-arcade-synth';
import {initialSettings} from '../oscillator-box/settings.ts';
import type {RootState} from '../store/store.ts';
import {selectWaveformPoints} from './selectors.ts';

const sine: RootState = {
  oscillator: {...initialSettings, wave: Wave.Sine, amplitude: 1, phase: 0},
};

describe('selectWaveformPoints', () => {
  it('plots two cycles of the oscillator wave: a sine at amplitude 1 starts at y 40 and peaks at y 10 a quarter cycle in (x 12.5)', () => {
    const points: string[] = selectWaveformPoints(sine).split(' ');

    expect([points[0], points[50]]).toStrictEqual(['0,40', '12.5,10']);
  });

  it('gives the same plot when only the frequency changes, from 440 Hz to 880 Hz', () => {
    const at440: string = selectWaveformPoints({
      oscillator: {...sine.oscillator, frequency: 440},
    });
    const at880: string = selectWaveformPoints({
      oscillator: {...sine.oscillator, frequency: 880},
    });

    expect(at880).toBe(at440);
  });

  it('redraws when the amplitude changes: a sine at amplitude 0.5 peaks at y 25', () => {
    const points: string[] = selectWaveformPoints({
      oscillator: {...sine.oscillator, amplitude: 0.5},
    }).split(' ');

    expect(points[50]).toBe('12.5,25');
  });
});
