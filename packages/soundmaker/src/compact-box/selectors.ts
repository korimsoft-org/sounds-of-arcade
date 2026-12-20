import type {SelectorFn} from 'korimsoft-slizz';
import type {RootState} from '../store/store.ts';
import type {BoxName} from './openBoxSlice.ts';

export const selectOpenBox: SelectorFn<RootState, BoxName | null> = (
  state: RootState,
): BoxName | null => state.openBox.openBox;
