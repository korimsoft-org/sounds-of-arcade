import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import type {AppState} from '../store/store.ts';
import type {RowId} from './row-id.ts';
import {
  type Row,
  type Rows,
  canAddRow,
  canRemoveRow,
  rowList,
} from './settings.ts';

// Reads one row's part of the state: the boxes of a row pass their row's id.
export type RowSelector<T> = (state: AppState, rowId: RowId) => T;

const selectRowsState: SelectorFn<AppState, Rows> = (state: AppState): Rows =>
  state.rows;

export const selectRowIds: SelectorFn<AppState, RowId[]> = (
  state: AppState,
): RowId[] => state.rows.allIds;

// A removed row's boxes can still ask for it once, while they are being taken away.
export const selectRow: RowSelector<Row | undefined> = (
  state: AppState,
  rowId: RowId,
): Row | undefined => state.rows.byId[rowId];

export const selectRows: SelectorFn<AppState, Row[]> = createSelector(
  [selectRowsState],
  rowList,
);

// The row's place in the list, counted from 1: the rows below a removed row move up and take the next lower number.
export const selectRowNumber: RowSelector<number> = (
  state: AppState,
  rowId: RowId,
): number => state.rows.allIds.indexOf(rowId) + 1;

export const selectCanAddRow: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => canAddRow(state.rows);

export const selectCanRemoveRow: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => canRemoveRow(state.rows);
