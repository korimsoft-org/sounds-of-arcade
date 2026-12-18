import {describe, expect, it} from '@jest/globals';
import {type Oscillator, oscillator} from 'sounds-of-arcade-synth';
import {initialSettings as initialEnvelopeSettings} from '../envelope-box/settings.ts';
import {initialPlayback} from '../play-preview/playbackSlice.ts';
import {initialExport} from '../save-export/exportSlice.ts';
import type {RootState} from '../store/store.ts';
import {initialSettings} from './settings.ts';
import {selectOscillator, selectOscillatorSettings} from './selectors.ts';

const state: RootState = {
  oscillator: {...initialSettings, frequency: 1, phase: 0.25, amplitude: 0.5},
  envelope: initialEnvelopeSettings,
  playback: initialPlayback,
  export: initialExport,
};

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
