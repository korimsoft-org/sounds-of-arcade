import type {SelectorFn} from 'korimsoft-slizz';
import type {RootState} from '../store/store.ts';
import type {Dynamic} from './dynamic.ts';

export const selectPickedDynamic: SelectorFn<RootState, Dynamic> = (
  state: RootState,
): Dynamic => state.dynamic;
