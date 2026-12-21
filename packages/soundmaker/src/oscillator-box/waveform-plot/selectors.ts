import {createSelector} from '@reduxjs/toolkit';
import type {Wave} from 'sounds-of-arcade-synth';
import type {RowId} from '../../row/row-id.ts';
import type {RowSelector} from '../../row/selectors.ts';
import type {RootState} from '../../store/store.ts';
import {selectOscillatorSettings} from '../selectors.ts';
import {plottedWave} from './waveform.ts';

export const selectWave: RowSelector<Wave | undefined> = (
  state: RootState,
  rowId: RowId,
): Wave | undefined => selectOscillatorSettings(state, rowId)?.wave;
const selectAmplitude: RowSelector<number | undefined> = (
  state: RootState,
  rowId: RowId,
): number | undefined => selectOscillatorSettings(state, rowId)?.amplitude;
const selectPhase: RowSelector<number | undefined> = (
  state: RootState,
  rowId: RowId,
): number | undefined => selectOscillatorSettings(state, rowId)?.phase;
const selectDuty: RowSelector<number | undefined> = (
  state: RootState,
  rowId: RowId,
): number | undefined => selectOscillatorSettings(state, rowId)?.duty;
const selectSeed: RowSelector<number | undefined> = (
  state: RootState,
  rowId: RowId,
): number | undefined => selectOscillatorSettings(state, rowId)?.seed;

// Each field read on its own, so a changed frequency leaves the plot as it was. A removed row has none of them.
export const selectWaveformSamples: RowSelector<number[]> = createSelector(
  [selectWave, selectAmplitude, selectPhase, selectDuty, selectSeed],
  (
    wave: Wave | undefined,
    amplitude: number | undefined,
    phase: number | undefined,
    duty: number | undefined,
    seed: number | undefined,
  ): number[] => {
    if (
      wave === undefined ||
      amplitude === undefined ||
      phase === undefined ||
      duty === undefined ||
      seed === undefined
    ) {
      return [];
    }

    return plottedWave({wave, amplitude, phase, duty, seed});
  },
);
