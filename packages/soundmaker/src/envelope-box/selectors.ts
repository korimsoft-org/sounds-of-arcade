import type {SelectorFn} from 'korimsoft-slizz';
import type {RootState} from '../store/store.ts';
import type {EnvelopeSettings} from './settings.ts';

export const selectEnvelopeSettings: SelectorFn<RootState, EnvelopeSettings> = (
  state: RootState,
): EnvelopeSettings => state.envelope;
