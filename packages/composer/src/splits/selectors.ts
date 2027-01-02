import type {SelectorFn} from 'korimsoft-slizz';
import type {AppState} from '../store/store.ts';
import type {NoteKind} from './note-kind.ts';
import {type SplitLength, fittingLength} from './split-length.ts';

export const selectPickedNoteKind: SelectorFn<AppState, NoteKind> = (
  state: AppState,
): NoteKind => state.splitChoice.noteKind;

export function selectPickedSplitLength(
  state: AppState,
  columnsPerBeat: number,
): SplitLength {
  return fittingLength(state.splitChoice.length, columnsPerBeat);
}
