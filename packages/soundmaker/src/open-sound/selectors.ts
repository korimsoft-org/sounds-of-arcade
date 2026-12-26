import type {SelectorFn} from 'korimsoft-slizz';
import type {SoundConfig} from '../save-export/sound-config.ts';
import type {AppState} from '../store/store.ts';

export const selectWaitingConfig: SelectorFn<AppState, SoundConfig | null> = (
  state: AppState,
): SoundConfig | null => state.openSound.waitingConfig;

export const selectRefusal: SelectorFn<AppState, string | null> = (
  state: AppState,
): string | null => state.openSound.refusal;
