import {describe, expect, it} from '@jest/globals';
import {initialSettings} from '../oscillator-box/settings.ts';
import {type RootState, createAppStore} from '../store/store.ts';
import {
  selectPitchSlide,
  selectPitchSummary,
  selectPitchSlideLimits,
} from './selectors.ts';

const state: RootState = createAppStore({
  oscillator: {
    ...initialSettings,
    range: {lower: 50, upper: 2000},
    slide: {active: true, frequency: 55, seconds: 0.08, bend: 1},
  },
}).getState();

describe('selectPitchSlide', () => {
  it("gives the oscillator's pitch slide", () => {
    expect(selectPitchSlide(state)).toStrictEqual({
      active: true,
      frequency: 55,
      seconds: 0.08,
      bend: 1,
    });
  });
});

describe('selectPitchSlideLimits', () => {
  it("gives the oscillator's frequency bounds, 50 Hz to 2000 Hz", () => {
    expect(selectPitchSlideLimits(state)).toStrictEqual({
      lower: 50,
      upper: 2000,
    });
  });
});

describe('selectPitchSummary', () => {
  it('gives the summary of the pitch box', () => {
    expect(selectPitchSummary(state)).toStrictEqual([
      'Slide: 440 → 55 Hz',
      'Time: 0.08 s',
      'Bend: 1',
    ]);
  });
});
