import {createSelector} from '@reduxjs/toolkit';
import type {Interval} from 'korimsoft-korimath';
import type {PitchSlide} from '../oscillator-box/settings.ts';
import type {RowId} from '../row/row-id.ts';
import {type RowSelector, selectRow} from '../row/selectors.ts';
import type {RootState} from '../store/store.ts';
import {pitchSummary} from './summary.ts';

export const selectPitchSlide: RowSelector<PitchSlide | undefined> = (
  state: RootState,
  rowId: RowId,
): PitchSlide | undefined =>
  selectRow(state, rowId)?.oscillator.slide ?? undefined;

// The slide target stays within the oscillator's frequency bounds.
export const selectPitchSlideLimits: RowSelector<Interval | undefined> = (
  state: RootState,
  rowId: RowId,
): Interval | undefined => selectRow(state, rowId)?.oscillator.range;

// The slide starts at the oscillator's frequency.
const selectPitchSlideStart: RowSelector<number | undefined> = (
  state: RootState,
  rowId: RowId,
): number | undefined => selectRow(state, rowId)?.oscillator.frequency;

export const selectPitchSummary: RowSelector<string[]> = createSelector(
  [selectPitchSlideStart, selectPitchSlide],
  (frequency: number | undefined, slide: PitchSlide | undefined): string[] =>
    frequency === undefined || slide === undefined
      ? []
      : pitchSummary(frequency, slide),
);
