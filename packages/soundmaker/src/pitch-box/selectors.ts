import {createSelector} from '@reduxjs/toolkit';
import type {Interval} from 'korimsoft-korimath';
import type {SelectorFn} from 'korimsoft-slizz';
import type {PitchSlide} from '../oscillator-box/settings.ts';
import type {RootState} from '../store/store.ts';
import {pitchSummary} from './summary.ts';

export const selectPitchSlide: SelectorFn<RootState, PitchSlide> = (
  state: RootState,
): PitchSlide => state.oscillator.slide;

// The slide target stays within the oscillator's frequency bounds.
export const selectPitchSlideLimits: SelectorFn<RootState, Interval> = (
  state: RootState,
): Interval => state.oscillator.range;

// The slide starts at the oscillator's frequency.
const selectPitchSlideStart: SelectorFn<RootState, number> = (
  state: RootState,
): number => state.oscillator.frequency;

export const selectPitchSummary: SelectorFn<RootState, string[]> =
  createSelector([selectPitchSlideStart, selectPitchSlide], pitchSummary);
