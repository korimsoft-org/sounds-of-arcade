import type {SelectorFn} from 'korimsoft-slizz';
import type {SoundConfig} from '../save-export/sound-config.ts';
import type {RootState} from '../store/store.ts';

export const selectWaitingConfig: SelectorFn<RootState, SoundConfig | null> = (
  state: RootState,
): SoundConfig | null => state.openSound.waitingConfig;

export const selectRefusal: SelectorFn<RootState, string | null> = (
  state: RootState,
): string | null => state.openSound.refusal;
