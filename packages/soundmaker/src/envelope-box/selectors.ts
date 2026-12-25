import {createSelector} from '@reduxjs/toolkit';
import type {RowId} from '../row/row-id.ts';
import {type RowSelector, selectRow} from '../row/selectors.ts';
import type {RootState} from '../store/store.ts';
import type {EnvelopeSettings} from './settings.ts';
import {envelopeSummary} from './summary.ts';

export const selectEnvelopeSettings: RowSelector<
  EnvelopeSettings | undefined
> = (state: RootState, rowId: RowId): EnvelopeSettings | undefined =>
  selectRow(state, rowId)?.envelope ?? undefined;

export const selectEnvelopeSummary: RowSelector<string[]> = createSelector(
  [selectEnvelopeSettings],
  (settings: EnvelopeSettings | undefined): string[] =>
    settings === undefined ? [] : envelopeSummary(settings),
);
