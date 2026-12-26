import type {SelectorFn} from 'korimsoft-slizz';
import type {AppState} from '../store/store.ts';
import type {Dynamic} from './dynamic.ts';

export const selectPickedDynamic: SelectorFn<AppState, Dynamic> = (
  state: AppState,
): Dynamic => state.dynamic;
