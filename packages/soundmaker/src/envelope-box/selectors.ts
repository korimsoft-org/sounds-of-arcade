import {createSelector} from '@reduxjs/toolkit';
import type {RowId} from '../row/row-id.ts';
import {type RowSelector, selectRow} from '../row/selectors.ts';
import type {RootState} from '../store/store.ts';
import type {EnvelopeSettings} from './settings.ts';
import {envelopeSummary} from './summary.ts';

export const selectEnvelopeSettings: RowSelector<
  EnvelopeSettings | null | undefined
> = (state: RootState, rowId: RowId): EnvelopeSettings | null | undefined =>
  selectRow(state, rowId)?.envelope;

export const selectEnvelopeSummary: RowSelector<string[]> = createSelector(
  [selectEnvelopeSettings],
  (settings: EnvelopeSettings | null | undefined): string[] =>
    settings === undefined || settings === null
      ? []
      : envelopeSummary(settings),
);
