import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import type {Wave} from 'sounds-of-arcade-synth';
import type {RootState} from '../../store/store.ts';
import {plottedWave} from './waveform.ts';

export const selectWave: SelectorFn<RootState, Wave> = (
  state: RootState,
): Wave => state.oscillator.wave;
const selectAmplitude: SelectorFn<RootState, number> = (
  state: RootState,
): number => state.oscillator.amplitude;
const selectPhase: SelectorFn<RootState, number> = (state: RootState): number =>
  state.oscillator.phase;
const selectDuty: SelectorFn<RootState, number> = (state: RootState): number =>
  state.oscillator.duty;
const selectSeed: SelectorFn<RootState, number> = (state: RootState): number =>
  state.oscillator.seed;

export const selectWaveformSamples: SelectorFn<RootState, number[]> =
  createSelector(
    [selectWave, selectAmplitude, selectPhase, selectDuty, selectSeed],
    (
      wave: Wave,
      amplitude: number,
      phase: number,
      duty: number,
      seed: number,
    ): number[] => plottedWave({wave, amplitude, phase, duty, seed}),
  );
