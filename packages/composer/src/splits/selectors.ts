import type {SelectorFn} from 'korimsoft-slizz';
import {
  selectColumnsPerBar,
  selectColumnsPerBeat,
  selectTopBlocks,
} from '../song/selectors.ts';
import type {AppState} from '../store/store.ts';
import type {Place} from '../track/track.ts';
import type {NoteKind} from './note-kind.ts';
import {type LinePiece, splitPieceAt} from './split.ts';
import {hasRoomForSplit} from './visible-splits.ts';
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

export function selectSplitPieceAt(
  state: AppState,
  place: Place,
): LinePiece | undefined {
  const columnsPerBar: number = selectColumnsPerBar(state);
  const columnsPerBeat: number = selectColumnsPerBeat(state);
  const piece: LinePiece = splitPieceAt(
    place,
    selectPickedSplitLength(state, columnsPerBeat),
    {columnsPerBar, columnsPerBeat},
  );
  return hasRoomForSplit(piece, selectTopBlocks(state), columnsPerBar)
    ? piece
    : undefined;
}
