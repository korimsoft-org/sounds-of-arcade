import {describe, expect, it} from '@jest/globals';
import {initialSettings} from '../oscillator-box/settings.ts';
import {pitchSummary} from './summary.ts';

describe('pitchSummary', () => {
  it('reads "Slide: off" while the slide is off', () => {
    expect(
      pitchSummary({
        ...initialSettings,
        slide: {active: false, frequency: 110, seconds: 0.1, bend: 1},
      }),
    ).toStrictEqual(['Slide: off']);
  });

  it('reads the slide from the frequency to its target, its time and its bend, each on its own line', () => {
    expect(
      pitchSummary({
        ...initialSettings,
        frequency: 440,
        slide: {active: true, frequency: 110, seconds: 0.1, bend: 1},
      }),
    ).toStrictEqual(['Slide: 440 → 110 Hz', 'Time: 0.1 s', 'Bend: 1']);
  });

  it('shows a bend of 0 and values cut to three decimals', () => {
    expect(
      pitchSummary({
        ...initialSettings,
        frequency: 160,
        slide: {active: true, frequency: 55.55555, seconds: 0.08, bend: 0},
      }),
    ).toStrictEqual(['Slide: 160 → 55.556 Hz', 'Time: 0.08 s', 'Bend: 0']);
  });
});
