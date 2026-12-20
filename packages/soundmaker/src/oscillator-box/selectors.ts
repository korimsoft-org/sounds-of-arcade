import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import type {Oscillator} from 'sounds-of-arcade-synth';
import type {RootState} from '../store/store.ts';
import {type OscillatorSettings, toOscillator} from './settings.ts';
import {oscillatorSummary} from './summary.ts';

export const selectOscillatorSettings: SelectorFn<
  RootState,
  OscillatorSettings
> = (state: RootState): OscillatorSettings => state.oscillator;

export const selectOscillator: SelectorFn<RootState, Oscillator> =
  createSelector([selectOscillatorSettings], toOscillator);

export const selectOscillatorSummary: SelectorFn<RootState, string[]> =
  createSelector([selectOscillatorSettings], oscillatorSummary);
