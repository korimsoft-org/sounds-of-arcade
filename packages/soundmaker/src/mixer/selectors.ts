import type {SelectorFn} from 'korimsoft-slizz';
import type {AppState} from '../store/store.ts';

export const selectMasterLevel: SelectorFn<AppState, number> = (
  state: AppState,
): number => state.masterLevel;
