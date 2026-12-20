import {describe, expect, it} from '@jest/globals';
import {type Oscillator, oscillator} from 'sounds-of-arcade-synth';
import {type RootState, createAppStore} from '../store/store.ts';
import {initialSettings} from './settings.ts';
import {
  selectOscillator,
  selectOscillatorSettings,
  selectOscillatorSummary,
} from './selectors.ts';

const state: RootState = createAppStore({
  oscillator: {...initialSettings, frequency: 1, phase: 0.25, amplitude: 0.5},
}).getState();

describe('selectOscillatorSettings', () => {
  it('gives the oscillator box settings', () => {
    expect(selectOscillatorSettings(state)).toBe(state.oscillator);
  });
});

describe('selectOscillator', () => {
  it('gives a synth oscillator that plays the settings: a 1 Hz sine with phase 0.25 and amplitude 0.5 gives 0.5 at t = 0', () => {
    expect(oscillator(selectOscillator(state))(0)).toBe(0.5);
  });

  it('gives the same oscillator while the settings stay the same', () => {
    const firstOscillator: Oscillator = selectOscillator(state);

    expect(selectOscillator({...state})).toBe(firstOscillator);
  });
});

describe('selectOscillatorSummary', () => {
  it('gives the summary of the oscillator box', () => {
    expect(selectOscillatorSummary(state)).toStrictEqual([
      'Wave: Sine',
      'Freq: 1 Hz',
      'Amp: 0.5',
      'Phase: 0.25',
    ]);
  });
});
