import type {SelectorFn} from 'korimsoft-slizz';
import {selectMarkedBars} from '../playback/selectors.ts';
import type {BarRange} from '../playback/song-column.ts';
import {
  selectBlockPieces,
  selectBlocks,
  selectColumnsPerBeat,
  selectFittingPattern,
  selectPatternById,
  selectSongSize,
} from '../song/selectors.ts';
import type {AppState} from '../store/store.ts';
import type {SongColumn} from '../track/track.ts';
import {type Block, type BlockSpan, fitsInSong} from './block.ts';
import {type Pattern, PatternUnit} from './pattern.ts';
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

export const selectOpenPattern: SelectorFn<AppState, Pattern | undefined> = (
  state: AppState,
): Pattern | undefined => {
  const {openPatternId}: AppState['editor'] = state.editor;
  return openPatternId === null
    ? undefined
    : selectPatternById(state, openPatternId);
};

export const selectMarkedBeatsSpan: SelectorFn<
  AppState,
  BlockSpan | undefined
> = (state: AppState): BlockSpan | undefined => {
  const {markedBeats}: AppState['placement'] = state.placement;
  if (markedBeats === null) {
    return undefined;
  }

  const {bar, from, to}: MarkedBeats = markedBeats;
  const columnsPerBeat: number = selectColumnsPerBeat(state);
  const span: BlockSpan = {
    bar,
    position: Math.min(from, to) * columnsPerBeat,
    barCount: 1,
    columnCount: (Math.abs(to - from) + 1) * columnsPerBeat,
  };
  return fitsInSong(span, selectSongSize(state)) ? span : undefined;
};

// A new object each time: a component reads it on a click only.
export function selectMarkedStretch(state: AppState): Stretch {
  const beatsSpan: BlockSpan | undefined = selectMarkedBeatsSpan(state);
  if (beatsSpan !== undefined) {
    const {bar, position, columnCount}: BlockSpan = beatsSpan;
    return {
      length: {
        unit: PatternUnit.Beat,
        unitCount: columnCount / selectColumnsPerBeat(state),
      },
      start: {bar, position},
    };
  }

  const {first, last}: BarRange = selectMarkedBars(state);
  return {
    length: {unit: PatternUnit.Bar, unitCount: last - first + 1},
    start: {bar: first, position: 0},
  };
}

function rangeText(unitName: string, first: number, last: number): string {
  return first === last
    ? `${unitName} ${first}`
    : `${unitName}s ${first} to ${last}`;
}

export const selectMarkedPieceText: SelectorFn<AppState, string> = (
  state: AppState,
): string => {
  const {length, start}: Stretch = selectMarkedStretch(state);
  if (length.unit === PatternUnit.Bar) {
    return rangeText('bar', start.bar + 1, start.bar + length.unitCount);
  }
  const firstBeat: number = start.position / selectColumnsPerBeat(state) + 1;
  return `${rangeText('beat', firstBeat, firstBeat + length.unitCount - 1)} of bar ${start.bar + 1}`;
};

// Bars marked while a pattern is picked are only a jump: the next click places that pattern on the grid.
export const selectAreBarsChosen: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean =>
  state.placement.areBarsMarkedByHand &&
  selectPickedPattern(state) === undefined;

export const selectPlacementHint: SelectorFn<AppState, string> = (
  state: AppState,
): string => {
  const pickedPattern: Pattern | undefined = selectPickedPattern(state);
  if (pickedPattern !== undefined) {
    return `Click the grid to place ${pickedPattern.name}`;
  }
  if (selectMarkedBeatsSpan(state) !== undefined) {
    return `Save as pattern makes one of ${selectMarkedPieceText(state)}`;
  }
  if (!selectAreBarsChosen(state)) {
    return 'Click a pattern, then its place on the grid';
  }

  return `Click a pattern to put it into ${selectMarkedPieceText(state)}`;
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
      selectBlockPieces(state, block).length > 0,
  );
