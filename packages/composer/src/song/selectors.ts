import {createSelector} from '@reduxjs/toolkit';
import type {SelectorFn} from 'korimsoft-slizz';
import {drums} from '../drums/drums.ts';
import {
  type Block,
  type BlockPiece,
  type LinkedBlock,
  type SongSize,
  type TopBlocks,
  blockPieces,
  blockSpan,
  patternHitAt,
  topBlockAt,
  topBlocksByColumn,
} from '../patterns/block.ts';
import {type Pattern, patternById} from '../patterns/pattern.ts';
import type {AppState} from '../store/store.ts';
import {
  type Hit,
  type HitSound,
  type Place,
  type SongColumn,
  type TrackLine,
  hitAt,
} from '../track/track.ts';
import {canUndo} from '../undo/undoable.ts';
import type {SongState} from './songSlice.ts';
import {
  type TimeSignature,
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

export function selectHitAt(state: AppState, place: Place): Hit | undefined {
  return hitAt(selectSong(state).drumTrack, place);
}

export const selectPatterns: SelectorFn<AppState, Pattern[]> = (
  state: AppState,
): Pattern[] => selectSong(state).drumPatterns;

export const selectBlocks: SelectorFn<AppState, Block[]> = (
  state: AppState,
): Block[] => selectSong(state).drumBlocks;

export function selectPatternById(
  state: AppState,
  patternId: string,
): Pattern | undefined {
  return patternById(selectPatterns(state), patternId);
}

const selectTopBlocks: SelectorFn<AppState, TopBlocks> = createSelector(
  [selectBlocks, selectPatterns],
  topBlocksByColumn,
);

export function selectBlockAt(
  state: AppState,
  column: SongColumn,
): LinkedBlock | undefined {
  return topBlockAt(selectTopBlocks(state), column);
}

export function selectPatternAt(
  state: AppState,
  column: SongColumn,
): Pattern | undefined {
  return selectBlockAt(state, column)?.pattern;
}

// This one and the next make a new object each time: a component compares their values.
export const selectSongSize: SelectorFn<AppState, SongSize> = (
  state: AppState,
): SongSize => ({
  columnsPerBar: selectColumnsPerBar(state),
  barCount: selectBarCount(state),
});

export function selectBlockPieces(state: AppState, block: Block): BlockPiece[] {
  const pattern: Pattern | undefined = selectPatternById(
    state,
    block.patternId,
  );
  return pattern === undefined
    ? []
    : blockPieces(blockSpan(block, pattern), selectSongSize(state));
}

export function selectSoundingHitAt(
  state: AppState,
  place: Place,
): HitSound | undefined {
  const linkedBlock: LinkedBlock | undefined = selectBlockAt(state, place);
  return linkedBlock === undefined
    ? selectHitAt(state, place)
    : patternHitAt(linkedBlock, place);
}

const secondsPerMinute: number = 60;

export const selectSecondsPerColumn: SelectorFn<AppState, number> = (
  state: AppState,
): number =>
  secondsPerMinute /
  (selectBeatsPerMinute(state) *
    sixteenthsPerTempoBeat(selectTimeSignature(state)));

export function selectHitsInColumn(
  state: AppState,
  column: SongColumn,
): HitSound[] {
  return drums
    .map((drum: TrackLine) =>
      selectSoundingHitAt(state, {key: drum.key, ...column}),
    )
    .filter((hit: HitSound | undefined) => hit !== undefined);
}

export const selectCanUndo: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => canUndo(state.song);
