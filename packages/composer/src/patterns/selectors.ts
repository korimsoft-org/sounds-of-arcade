import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {selectMarkedBars, selectStartBar} from '../playback/selectors.ts';
import type {BarRange} from '../playback/song-column.ts';
import {
  selectBarCount,
  selectBeatsPerBar,
  selectBlockPiece,
  selectBlocks,
  selectColumnsPerBar,
  selectColumnsPerBeat,
  selectFittingPattern,
  selectPatternById,
  selectSongSize,
  selectVisibleSplits,
} from '../song/selectors.ts';
import {
  type VisibleSplits,
  hasVisibleSplitIn,
} from '../splits/visible-splits.ts';
import type {AppState} from '../store/store.ts';
import {type SongColumn, songColumnAt} from '../track/track.ts';
import {canFillBars} from './bar-fill.ts';
import {type Block, type BlockSpan, fitsInSong} from './block.ts';
import type {Pattern} from './pattern.ts';
import type {MarkedBeats} from './placementSlice.ts';
import type {Stretch} from './stretch.ts';

export const selectPickedPattern: SelectorFn<AppState, Pattern | undefined> = (
  state: AppState,
): Pattern | undefined => {
  const {pickedPatternId}: AppState['placement'] = state.placement;
  return pickedPatternId === null
    ? undefined
    : selectFittingPattern(state, pickedPatternId);
};

export const selectIsDragging: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => state.placement.isDragging;

export const selectDraggedBlockId: SelectorFn<AppState, string | null> = (
  state: AppState,
): string | null => state.placement.draggedBlockId;

export const selectOpenPattern: SelectorFn<AppState, Pattern | undefined> = (
  state: AppState,
): Pattern | undefined => {
  const {openPatternId}: AppState['editor'] = state.editor;
  return openPatternId === null
    ? undefined
    : selectPatternById(state, openPatternId);
};

export const selectMarkedColumns: SelectorFn<AppState, BlockSpan | undefined> =
  createSelector(
    [
      (state: AppState): MarkedBeats | null => state.placement.markedBeats,
      selectColumnsPerBeat,
      selectColumnsPerBar,
      selectBarCount,
    ],
    (
      markedBeats: MarkedBeats | null,
      columnsPerBeat: number,
      columnsPerBar: number,
      barCount: number,
    ): BlockSpan | undefined => {
      if (markedBeats === null) {
        return undefined;
      }

      const {from, to}: MarkedBeats = markedBeats;
      const markedColumns: BlockSpan = {
        ...songColumnAt(Math.min(from, to) * columnsPerBeat, columnsPerBar),
        columnCount: (Math.abs(to - from) + 1) * columnsPerBeat,
        columnsPerBar,
      };
      return fitsInSong(markedColumns, {columnsPerBar, barCount})
        ? markedColumns
        : undefined;
    },
  );

export const selectMarkedStretch: SelectorFn<AppState, Stretch> =
  createSelector(
    [
      selectMarkedColumns,
      selectColumnsPerBeat,
      selectBeatsPerBar,
      selectStartBar,
      (state: AppState): number => selectMarkedBars(state).last,
    ],
    (
      markedColumns: BlockSpan | undefined,
      columnsPerBeat: number,
      beatsInBar: number,
      firstBar: number,
      lastBar: number,
    ): Stretch => {
      if (markedColumns !== undefined) {
        const {bar, position, columnCount}: BlockSpan = markedColumns;
        return {
          beatCount: columnCount / columnsPerBeat,
          start: {bar, position},
        };
      }

      return {
        beatCount: (lastBar - firstBar + 1) * beatsInBar,
        start: {bar: firstBar, position: 0},
      };
    },
  );

export const selectIsSplitMarked: SelectorFn<AppState, boolean> =
  createSelector(
    [
      selectVisibleSplits,
      selectMarkedStretch,
      selectColumnsPerBeat,
      selectColumnsPerBar,
    ],
    (
      visibleSplits: VisibleSplits,
      {beatCount, start}: Stretch,
      columnsPerBeat: number,
      columnsPerBar: number,
    ): boolean =>
      hasVisibleSplitIn(visibleSplits, {
        ...start,
        columnCount: beatCount * columnsPerBeat,
        columnsPerBar,
      }),
  );

function rangeText(unitName: string, first: number, last: number): string {
  return first === last
    ? `${unitName} ${first}`
    : `${unitName}s ${first} to ${last}`;
}

export const selectMarkedPieceText: SelectorFn<AppState, string> = (
  state: AppState,
): string => {
  if (selectMarkedColumns(state) === undefined) {
    const {first, last}: BarRange = selectMarkedBars(state);
    return rangeText('bar', first + 1, last + 1);
  }
  const {beatCount, start}: Stretch = selectMarkedStretch(state);
  const firstBeat: number = start.position / selectColumnsPerBeat(state);
  const lastBeat: SongColumn = songColumnAt(
    firstBeat + beatCount - 1,
    selectBeatsPerBar(state),
  );
  return lastBeat.bar === 0
    ? `${rangeText('beat', firstBeat + 1, lastBeat.position + 1)} of bar ${start.bar + 1}`
    : `beat ${firstBeat + 1} of bar ${start.bar + 1} to beat ${lastBeat.position + 1} of bar ${start.bar + lastBeat.bar + 1}`;
};

export const splitsNotSavedText: string =
  'Triplets and quintuplets cannot be saved as a pattern yet';

// Bars marked while a pattern is picked are only a jump: the next click places that pattern on the grid.
export const selectAreBarsChosen: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean =>
  state.placement.areBarsMarkedByHand &&
  selectPickedPattern(state) === undefined;

export function selectCanFillMarkedBars(
  state: AppState,
  pattern: Pattern,
): boolean {
  return canFillBars(
    pattern,
    selectMarkedBars(state),
    selectSongSize(state),
    selectBlocks(state),
  );
}

function selectRefusedPattern(state: AppState): Pattern | undefined {
  const {refusedPatternId}: AppState['placement'] = state.placement;
  const pattern: Pattern | undefined =
    refusedPatternId === null
      ? undefined
      : selectFittingPattern(state, refusedPatternId);
  return pattern && !selectCanFillMarkedBars(state, pattern)
    ? pattern
    : undefined;
}

export const selectPlacementHint: SelectorFn<AppState, string> = (
  state: AppState,
): string => {
  const pickedPattern: Pattern | undefined = selectPickedPattern(state);
  if (pickedPattern !== undefined) {
    return selectIsDragging(state)
      ? `Drop ${pickedPattern.name} on the grid`
      : `Click the grid to place ${pickedPattern.name}`;
  }
  if (selectMarkedColumns(state) !== undefined) {
    return selectIsSplitMarked(state)
      ? splitsNotSavedText
      : `Save as pattern makes one of ${selectMarkedPieceText(state)}`;
  }
  if (!selectAreBarsChosen(state)) {
    return 'Click a pattern, then its place on the grid';
  }

  const refusedPattern: Pattern | undefined = selectRefusedPattern(state);
  return refusedPattern === undefined
    ? `Click a pattern to put it into ${selectMarkedPieceText(state)}`
    : `No room for ${refusedPattern.name} in ${selectMarkedPieceText(state)}`;
};

export const selectPointedColumn: SelectorFn<AppState, SongColumn | null> = (
  state: AppState,
): SongColumn | null => state.placement.pointedColumn;

// A block that a shorter song or bar hides does not count, so Delete never removes what is not on the page.
export const selectSelectedBlock: SelectorFn<AppState, Block | undefined> = (
  state: AppState,
): Block | undefined =>
  selectBlocks(state).find(
    (block: Block) =>
      block.id === state.placement.selectedBlockId &&
      selectBlockPiece(state, block) !== undefined,
  );
