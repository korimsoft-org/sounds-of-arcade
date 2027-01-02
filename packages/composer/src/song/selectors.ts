import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn, SliceState} from 'korimsoft-slizz';
import {
  type Block,
  type BlockPiece,
  type LinkedBlock,
  type SongSize,
  type TopBlocks,
  blockPiece,
  linkedBlocks,
  topBlockAt,
  topBlocksByColumn,
} from '../patterns/block.ts';
import {
  type Pattern,
  type PatternLook,
  fittingPattern,
  patternById,
} from '../patterns/pattern.ts';
import type {Split} from '../splits/split.ts';
import {
  type VisibleSplits,
  visibleSplitAt,
  visibleSplitsByPlace,
} from '../splits/visible-splits.ts';
import {itemsOf} from '../store/slice-state.ts';
import type {AppState} from '../store/store.ts';
import type {
  ColumnHit,
  HitSound,
  HitsInColumn,
  Place,
  SongColumn,
  Track,
} from '../track/track.ts';
import {canUndo} from '../undo/undoable.ts';
import type {SongState} from './songSlice.ts';
import {soundingHitAt, soundingHitsInColumn} from './sounding-hits.ts';
import {
  type TimeSignature,
  beatsPerBar,
  sixteenthsPerBar,
  sixteenthsPerBeat,
  sixteenthsPerTempoBeat,
} from './time-signature.ts';

const selectSong: SelectorFn<AppState, SongState> = (
  state: AppState,
): SongState => state.song.present;

export const selectTimeSignature: SelectorFn<AppState, TimeSignature> = (
  state: AppState,
): TimeSignature => selectSong(state).timeSignature;

export const selectBeatsPerMinute: SelectorFn<AppState, number> = (
  state: AppState,
): number => selectSong(state).beatsPerMinute;

export const selectBarCount: SelectorFn<AppState, number> = (
  state: AppState,
): number => selectSong(state).bars;

export const selectColumnsPerBar: SelectorFn<AppState, number> = (
  state: AppState,
): number => sixteenthsPerBar(selectTimeSignature(state));

export const selectColumnsPerBeat: SelectorFn<AppState, number> = (
  state: AppState,
): number => sixteenthsPerBeat(selectTimeSignature(state));

export const selectBeatsPerBar: SelectorFn<AppState, number> = (
  state: AppState,
): number => beatsPerBar(selectTimeSignature(state));

const selectDrumPatterns: SelectorFn<AppState, SliceState<Pattern>> = (
  state: AppState,
): SliceState<Pattern> => selectSong(state).drumPatterns;

const selectDrumBlocks: SelectorFn<AppState, SliceState<Block>> = (
  state: AppState,
): SliceState<Block> => selectSong(state).drumBlocks;

export const selectPatterns: SelectorFn<AppState, Pattern[]> = createSelector(
  [selectDrumPatterns],
  (patterns: SliceState<Pattern>): Pattern[] => itemsOf(patterns),
);

export const selectNextPatternNumber: SelectorFn<AppState, number> = (
  state: AppState,
): number => selectSong(state).nextPatternNumber;

export const selectBlocks: SelectorFn<AppState, Block[]> = createSelector(
  [selectDrumBlocks],
  (blocks: SliceState<Block>): Block[] => itemsOf(blocks),
);

export function selectPatternById(
  state: AppState,
  patternId: string,
): Pattern | undefined {
  return patternById(selectDrumPatterns(state), patternId);
}

export function selectFittingPattern(
  state: AppState,
  patternId: string,
): Pattern | undefined {
  return fittingPattern(
    selectDrumPatterns(state),
    patternId,
    selectTimeSignature(state),
  );
}

export const selectTopBlocks: SelectorFn<AppState, TopBlocks> = createSelector(
  [selectDrumBlocks, selectDrumPatterns, selectColumnsPerBar],
  topBlocksByColumn,
);

export const selectVisibleSplits: SelectorFn<AppState, VisibleSplits> =
  createSelector(
    [
      (state: AppState): SliceState<Split> => selectSong(state).drumSplits,
      selectTopBlocks,
      selectColumnsPerBar,
    ],
    visibleSplitsByPlace,
  );

export function selectVisibleSplitAt(
  state: AppState,
  place: Place,
): Split | undefined {
  return visibleSplitAt(selectVisibleSplits(state), place);
}

export function selectBlockAt(
  state: AppState,
  column: SongColumn,
): LinkedBlock | undefined {
  return topBlockAt(selectTopBlocks(state), column);
}

// This one and the next two make a new object each time: a component compares their values.
export function selectPatternLookAt(
  state: AppState,
  column: SongColumn,
): PatternLook | undefined {
  const pattern: Pattern | undefined = selectBlockAt(state, column)?.pattern;
  return pattern && {id: pattern.id, name: pattern.name, tint: pattern.tint};
}

export const selectSongSize: SelectorFn<AppState, SongSize> = (
  state: AppState,
): SongSize => ({
  columnsPerBar: selectColumnsPerBar(state),
  barCount: selectBarCount(state),
});

// Every block asks for its piece at every change, too often to work out all blocks each time.
const selectLinkedBlocksById: SelectorFn<
  AppState,
  ReadonlyMap<string, LinkedBlock>
> = createSelector(
  [selectDrumBlocks, selectDrumPatterns, selectColumnsPerBar],
  (
    blocks: SliceState<Block>,
    patterns: SliceState<Pattern>,
    columnsPerBar: number,
  ): ReadonlyMap<string, LinkedBlock> =>
    new Map(
      linkedBlocks(blocks, patterns, columnsPerBar).map(
        (linkedBlock: LinkedBlock) => [linkedBlock.block.id, linkedBlock],
      ),
    ),
);

export function selectBlockPiece(
  state: AppState,
  block: Block,
): BlockPiece | undefined {
  const linkedBlock: LinkedBlock | undefined = selectLinkedBlocksById(
    state,
  ).get(block.id);
  return linkedBlock && blockPiece(linkedBlock.span, selectSongSize(state));
}

export function selectSoundingHitAt(
  state: AppState,
  place: Place,
): HitSound | undefined {
  return soundingHitAt(
    selectSong(state).drumTrack,
    selectTopBlocks(state),
    place,
  );
}

const secondsPerMinute: number = 60;

export const selectSecondsPerColumn: SelectorFn<AppState, number> = (
  state: AppState,
): number =>
  secondsPerMinute /
  (selectBeatsPerMinute(state) *
    sixteenthsPerTempoBeat(selectTimeSignature(state)));

export const selectHitsInColumn: SelectorFn<AppState, HitsInColumn> =
  createSelector(
    [
      (state: AppState): Track => selectSong(state).drumTrack,
      selectVisibleSplits,
      selectTopBlocks,
    ],
    (
      track: Track,
      visibleSplits: VisibleSplits,
      topBlocks: TopBlocks,
    ): HitsInColumn =>
      (column: SongColumn): ColumnHit[] =>
        soundingHitsInColumn({track, visibleSplits, topBlocks}, column),
  );

export const selectCanUndo: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => canUndo(state.song);
