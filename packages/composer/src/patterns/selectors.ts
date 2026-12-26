import type {SelectorFn} from 'korimsoft-slizz';
import {selectMarkedBars} from '../playback/selectors.ts';
import type {BarRange} from '../playback/song-column.ts';
import {
  selectBlockPieces,
  selectBlocks,
  selectPatternById,
  selectTimeSignature,
} from '../song/selectors.ts';
import type {AppState} from '../store/store.ts';
import type {SongColumn} from '../track/track.ts';
import type {Block} from './block.ts';
import {type Pattern, fitsTimeSignature} from './pattern.ts';

export const selectPickedPattern: SelectorFn<AppState, Pattern | undefined> = (
  state: AppState,
): Pattern | undefined => {
  const {pickedPatternId}: AppState['placement'] = state.placement;
  const pattern: Pattern | undefined =
    pickedPatternId === null
      ? undefined
      : selectPatternById(state, pickedPatternId);

  return pattern && fitsTimeSignature(pattern, selectTimeSignature(state))
    ? pattern
    : undefined;
};

export const selectAreBarsChosen: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => state.placement.areBarsChosen;

export const selectPlacementHint: SelectorFn<AppState, string> = (
  state: AppState,
): string => {
  const pickedPattern: Pattern | undefined = selectPickedPattern(state);
  if (pickedPattern !== undefined) {
    return `Click the grid to place ${pickedPattern.name}`;
  }
  if (!selectAreBarsChosen(state)) {
    return 'Click a pattern, then its place on the grid';
  }

  const {first, last}: BarRange = selectMarkedBars(state);
  return first === last
    ? `Click a pattern to put it into bar ${first + 1}`
    : `Click a pattern to put it into bars ${first + 1} to ${last + 1}`;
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
