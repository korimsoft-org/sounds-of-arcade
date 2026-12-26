import type {SelectorFn} from 'korimsoft-slizz';
import type {AppState} from '../store/store.ts';
import type {CompressorSettings} from './settings.ts';

export const selectCompressor: SelectorFn<AppState, CompressorSettings> = (
  state: AppState,
): CompressorSettings => state.compressor;
