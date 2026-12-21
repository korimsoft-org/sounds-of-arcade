import {createSelector} from '@reduxjs/toolkit';
import type {RowId} from '../row/row-id.ts';
import {type RowSelector, selectRow} from '../row/selectors.ts';
import type {RootState} from '../store/store.ts';
import type {OscillatorSettings} from './settings.ts';
import {oscillatorSummary} from './summary.ts';

export const selectOscillatorSettings: RowSelector<OscillatorSettings> = (
  state: RootState,
  rowId: RowId,
): OscillatorSettings => selectRow(state, rowId).oscillator;

export const selectOscillatorSummary: RowSelector<string[]> = createSelector(
  [selectOscillatorSettings],
  oscillatorSummary,
);
