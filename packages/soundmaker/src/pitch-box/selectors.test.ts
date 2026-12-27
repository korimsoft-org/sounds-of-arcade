import {describe, expect, it} from '@jest/globals';
import {initialSettings} from '../oscillator-box/settings.ts';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type AppState, createAppStore} from '../store/store.ts';
import {
  selectPitchSlide,
  selectPitchSummary,
  selectPitchSlideLimits,
} from './selectors.ts';

// The first row has no slide, so each selector reads the row it names.
const state: AppState = createAppStore({
  rows: rowsOf([
    {
      ...openingRow('first'),
      oscillator: {...initialSettings, slide: null},
    },
    {
      ...openingRow('second'),
      oscillator: {
        ...initialSettings,
        frequency: 440,
        range: {lower: 50, upper: 2000},
        slide: {frequency: 55, seconds: 0.08, bend: 1},
      },
    },
  ]),
}).getState();

describe('selectPitchSlide', () => {
  it("gives the pitch slide of the named row's oscillator", () => {
    expect(selectPitchSlide(state, 'second')).toStrictEqual({
      frequency: 55,
      seconds: 0.08,
      bend: 1,
    });
  });

  it('gives no pitch slide for a row without one', () => {
    expect(selectPitchSlide(state, 'first')).toBeNull();
  });

  it('gives no pitch slide for a removed row', () => {
    expect(selectPitchSlide(state, 'removed')).toBeUndefined();
  });
});

describe('selectPitchSlideLimits', () => {
  it("gives the frequency bounds of the named row's oscillator, 50 Hz to 2000 Hz", () => {
    expect(selectPitchSlideLimits(state, 'second')).toStrictEqual({
      lower: 50,
      upper: 2000,
    });
  });

  it('gives no frequency bounds for a removed row', () => {
    expect(selectPitchSlideLimits(state, 'removed')).toBeUndefined();
  });
});

describe('selectPitchSummary', () => {
  it('gives the summary of the pitch box of the named row', () => {
    expect(selectPitchSummary(state, 'second')).toStrictEqual([
      'Slide: 440 → 55 Hz',
      'Time: 0.08 s',
      'Bend: 1',
    ]);
  });

  it('gives an empty summary for a row without a pitch slide', () => {
    expect(selectPitchSummary(state, 'first')).toStrictEqual([]);
  });

  it('gives an empty summary for a removed row', () => {
    expect(selectPitchSummary(state, 'removed')).toStrictEqual([]);
  });
});
