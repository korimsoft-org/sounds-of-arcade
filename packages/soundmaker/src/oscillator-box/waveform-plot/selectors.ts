import {createSelector} from '@reduxjs/toolkit';
import type {Wave} from 'sounds-of-arcade-synth';
import type {RowId} from '../../row/row-id.ts';
import {type RowSelector, selectRow} from '../../row/selectors.ts';
import type {RootState} from '../../store/store.ts';
import {plottedWave} from './waveform.ts';

export const selectWave: RowSelector<Wave> = (
  state: RootState,
  rowId: RowId,
): Wave => selectRow(state, rowId).oscillator.wave;
const selectAmplitude: RowSelector<number> = (
  state: RootState,
  rowId: RowId,
): number => selectRow(state, rowId).oscillator.amplitude;
const selectPhase: RowSelector<number> = (
  state: RootState,
  rowId: RowId,
): number => selectRow(state, rowId).oscillator.phase;
const selectDuty: RowSelector<number> = (
  state: RootState,
  rowId: RowId,
): number => selectRow(state, rowId).oscillator.duty;
const selectSeed: RowSelector<number> = (
  state: RootState,
  rowId: RowId,
): number => selectRow(state, rowId).oscillator.seed;

export const selectWaveformSamples: RowSelector<number[]> = createSelector(
  [selectWave, selectAmplitude, selectPhase, selectDuty, selectSeed],
  (
    wave: Wave,
    amplitude: number,
    phase: number,
    duty: number,
    seed: number,
  ): number[] => plottedWave({wave, amplitude, phase, duty, seed}),
);
