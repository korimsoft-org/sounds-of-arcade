import type {SelectorFn} from 'korimsoft-slizz';
import {drums} from '../drums/drums.ts';
import {
  type Block,
  type BlockPiece,
  blockAt,
  blockPieces,
  blockSpan,
  patternHitAt,
} from '../patterns/block.ts';
import type {Pattern, PatternHit} from '../patterns/pattern.ts';
import type {AppState} from '../store/store.ts';
import {
  type Hit,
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
  return selectPatterns(state).find(({id}: Pattern) => id === patternId);
}

export function selectBlockAt(
  state: AppState,
  column: SongColumn,
): Block | undefined {
  return blockAt(selectBlocks(state), selectPatterns(state), column);
}

export function selectPatternAt(
  state: AppState,
  column: SongColumn,
): Pattern | undefined {
  const block: Block | undefined = selectBlockAt(state, column);
  return block && selectPatternById(state, block.patternId);
}

// A new list each time: a component compares its pieces, not the list.
export function selectBlockPieces(state: AppState, block: Block): BlockPiece[] {
  const pattern: Pattern | undefined = selectPatternById(
    state,
    block.patternId,
  );
  return pattern === undefined
    ? []
    : blockPieces(blockSpan(block, pattern), {
        columnsPerBar: selectColumnsPerBar(state),
        barCount: selectBarCount(state),
      });
}

export function selectSoundingHitAt(
  state: AppState,
  place: Place,
): Hit | PatternHit | undefined {
  const block: Block | undefined = selectBlockAt(state, place);
  const pattern: Pattern | undefined =
    block && selectPatternById(state, block.patternId);

  return block && pattern
    ? patternHitAt(block, pattern, place)
    : selectHitAt(state, place);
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
): (Hit | PatternHit)[] {
  return drums
    .map((drum: TrackLine) =>
      selectSoundingHitAt(state, {key: drum.key, ...column}),
    )
    .filter((hit: Hit | PatternHit | undefined) => hit !== undefined);
}

export const selectCanUndo: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => canUndo(state.song);
