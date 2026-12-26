import {createSelector} from '@reduxjs/toolkit';
import type {RowId} from '../row/row-id.ts';
import {type RowSelector, selectRow} from '../row/selectors.ts';
import type {AppState} from '../store/store.ts';
import type {OscillatorSettings} from './settings.ts';
import {oscillatorSummary} from './summary.ts';

export const selectOscillatorSettings: RowSelector<
  OscillatorSettings | undefined
> = (state: AppState, rowId: RowId): OscillatorSettings | undefined =>
  selectRow(state, rowId)?.oscillator;

export const selectOscillatorSummary: RowSelector<string[]> = createSelector(
  [selectOscillatorSettings],
  (settings: OscillatorSettings | undefined): string[] =>
    settings === undefined ? [] : oscillatorSummary(settings),
);
