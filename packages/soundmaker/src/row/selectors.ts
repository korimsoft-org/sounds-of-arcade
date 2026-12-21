import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import type {RootState} from '../store/store.ts';
import type {RowId} from './row-id.ts';
import {type Row, type Rows, rowList} from './settings.ts';

// Reads one row's part of the state: the boxes of a row pass their row's id.
export type RowSelector<T> = (state: RootState, rowId: RowId) => T;

const selectRowsState: SelectorFn<RootState, Rows> = (state: RootState): Rows =>
  state.rows;

export const selectRowIds: SelectorFn<RootState, RowId[]> = (
  state: RootState,
): RowId[] => state.rows.allIds;

// A removed row's boxes can still ask for it once, while they are being taken away.
export const selectRow: RowSelector<Row | undefined> = (
  state: RootState,
  rowId: RowId,
): Row | undefined => state.rows.byId[rowId];

export const selectRows: SelectorFn<RootState, Row[]> = createSelector(
  [selectRowsState],
  rowList,
);
