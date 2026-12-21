import type {SelectorFn} from 'korimsoft-slizz';
import type {RootState} from '../store/store.ts';
import type {RowBox} from './openBoxSlice.ts';

export const selectOpenBox: SelectorFn<RootState, RowBox | null> = (
  state: RootState,
): RowBox | null => state.openBox.openBox;
