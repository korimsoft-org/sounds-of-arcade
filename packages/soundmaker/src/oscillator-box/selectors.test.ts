import {describe, expect, it} from '@jest/globals';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type RootState, createAppStore} from '../store/store.ts';
import {type OscillatorSettings, initialSettings} from './settings.ts';
import {
  selectOscillatorSettings,
  selectOscillatorSummary,
} from './selectors.ts';

const changed: OscillatorSettings = {
  ...initialSettings,
  frequency: 1,
  phase: 0.25,
  amplitude: 0.5,
};

// The first row keeps the opening values, so each selector reads the row it names.
const state: RootState = createAppStore({
  rows: rowsOf([
    openingRow('first'),
    {...openingRow('second'), oscillator: changed},
  ]),
}).getState();

describe('selectOscillatorSettings', () => {
  it('gives the oscillator box settings of the named row', () => {
    expect(selectOscillatorSettings(state, 'second')).toStrictEqual(changed);
  });

  it('gives no settings for a removed row', () => {
    expect(selectOscillatorSettings(state, 'removed')).toBeUndefined();
  });
});

describe('selectOscillatorSummary', () => {
  it('gives the summary of the named row oscillator box', () => {
    expect(selectOscillatorSummary(state, 'second')).toStrictEqual([
      'Wave: Sine',
      'Freq: 1 Hz',
      'Amp: 0.5',
      'Phase: 0.25',
      'Length: 0.5 s',
    ]);
  });

  it('gives the same summary while the row stays the same', () => {
    const summary: string[] = selectOscillatorSummary(state, 'second');

    expect(selectOscillatorSummary({...state}, 'second')).toBe(summary);
  });

  it('gives an empty summary for a removed row', () => {
    expect(selectOscillatorSummary(state, 'removed')).toStrictEqual([]);
  });
});
