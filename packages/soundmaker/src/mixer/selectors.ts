import type {SelectorFn} from 'korimsoft-slizz';
import type {RootState} from '../store/store.ts';

export const selectMasterLevel: SelectorFn<RootState, number> = (
  state: RootState,
): number => state.masterLevel;
