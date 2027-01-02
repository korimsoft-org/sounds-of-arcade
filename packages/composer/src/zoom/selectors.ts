import type {SelectorFn} from 'korimsoft-slizz';
import type {AppState} from '../store/store.ts';
import type {Zoom} from './zoom.ts';

export const selectZoom: SelectorFn<AppState, Zoom> = (state: AppState): Zoom =>
  state.zoom;
