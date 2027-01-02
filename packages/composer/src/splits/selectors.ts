import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {
  selectColumnsPerBar,
  selectColumnsPerBeat,
  selectTopBlocks,
} from '../song/selectors.ts';
import type {TopBlocks} from '../patterns/block.ts';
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

export type SplitPieceFinder = (place: Place) => LinePiece | undefined;

export const selectSplitPieceFinder: SelectorFn<AppState, SplitPieceFinder> =
  createSelector(
    [
      (state: AppState): SplitLength =>
        selectPickedSplitLength(state, selectColumnsPerBeat(state)),
      selectTopBlocks,
      selectColumnsPerBar,
      selectColumnsPerBeat,
    ],
    (
      length: SplitLength,
      topBlocks: TopBlocks,
      columnsPerBar: number,
      columnsPerBeat: number,
    ): SplitPieceFinder =>
      (place: Place): LinePiece | undefined => {
        const piece: LinePiece = splitPieceAt(place, length, {
          columnsPerBar,
          columnsPerBeat,
        });
        return hasRoomForSplit(piece, topBlocks, columnsPerBar)
          ? piece
          : undefined;
      },
  );
