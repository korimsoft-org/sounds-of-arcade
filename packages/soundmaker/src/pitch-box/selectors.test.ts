import {describe, expect, it} from '@jest/globals';
import {initialSettings} from '../oscillator-box/settings.ts';
import {type RootState, createAppStore} from '../store/store.ts';
import {selectPitchSlide, selectSlideLimits} from './selectors.ts';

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

describe('selectSlideLimits', () => {
  it("gives the oscillator's frequency bounds, 50 Hz to 2000 Hz", () => {
    expect(selectSlideLimits(state)).toStrictEqual({lower: 50, upper: 2000});
  });
});
