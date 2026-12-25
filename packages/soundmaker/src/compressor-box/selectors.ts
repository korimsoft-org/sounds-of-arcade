import type {SelectorFn} from 'korimsoft-slizz';
import type {RootState} from '../store/store.ts';
import type {CompressorSettings} from './settings.ts';

export const selectCompressor: SelectorFn<RootState, CompressorSettings> = (
  state: RootState,
): CompressorSettings => state.compressor;
