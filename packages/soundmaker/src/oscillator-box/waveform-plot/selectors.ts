import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import type {Wave} from 'sounds-of-arcade-synth';
import type {RootState} from '../../store/store.ts';
import {toPolylinePoints} from './plotScreen.ts';
import {twoCycles} from './waveform.ts';

const selectWave: SelectorFn<RootState, Wave> = (state: RootState): Wave =>
  state.oscillator.wave;
const selectAmplitude: SelectorFn<RootState, number> = (
  state: RootState,
): number => state.oscillator.amplitude;
const selectPhase: SelectorFn<RootState, number> = (state: RootState): number =>
  state.oscillator.phase;
const selectDuty: SelectorFn<RootState, number> = (state: RootState): number =>
  state.oscillator.duty;

export const selectWaveformPoints: SelectorFn<RootState, string> =
  createSelector(
    [selectWave, selectAmplitude, selectPhase, selectDuty],
    (wave: Wave, amplitude: number, phase: number, duty: number): string =>
      toPolylinePoints(twoCycles({wave, amplitude, phase, duty})),
  );
