import type {SelectorFn} from 'korimsoft-slizz';
import {selectRow} from '../row/selectors.ts';
import type {RootState} from '../store/store.ts';
import type {RowBox} from './openBoxSlice.ts';

// The box of a removed row is open no longer.
export const selectOpenBox: SelectorFn<RootState, RowBox | null> = (
  state: RootState,
): RowBox | null => {
  const openBox: RowBox | null = state.openBox.openBox;

  return openBox !== null && selectRow(state, openBox.rowId) !== undefined
    ? openBox
    : null;
};
