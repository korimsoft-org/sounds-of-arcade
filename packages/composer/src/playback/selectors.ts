import {isInInterval} from 'korimsoft-korimath';
import type {SelectorFn} from 'korimsoft-slizz';
import {type SongSize, patternSize} from '../patterns/block.ts';
import type {Pattern, PatternHit} from '../patterns/pattern.ts';
import {
  selectBarCount,
  selectColumnsPerBar,
  selectHitsInColumn,
  selectPatternById,
} from '../song/selectors.ts';
import type {AppState} from '../store/store.ts';
import {type HitSound, type SongColumn, columnNumber} from '../track/track.ts';
import {LoopMode, type Playback, PlaybackSource} from './playbackSlice.ts';
import type {BarRange, SongRoute} from './song-column.ts';

export const selectIsPlaying: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => state.playback.playingPart?.source === PlaybackSource.Song;

export const selectPlayingPatternId: SelectorFn<AppState, string | null> = (
  state: AppState,
): string | null => {
  const {playingPart}: Playback = state.playback;
  return playingPart?.source === PlaybackSource.Pattern
    ? playingPart.patternId
    : null;
};

export const selectIsAnythingPlaying: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => state.playback.playingPart !== null;

export const selectLoopMode: SelectorFn<AppState, LoopMode> = (
  state: AppState,
): LoopMode => state.playback.loopMode;

export const selectIsSoundMissing: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => state.playback.isSoundMissing;

export const selectJumpCount: SelectorFn<AppState, number> = (
  state: AppState,
): number => state.playback.jumpCount;

// A shortened song can have lost the marked bars: its last bar stands in for them.
export function selectMarkedBars(state: AppState): BarRange {
  const {clickedBar, shiftClickedBar}: Playback = state.playback;
  const lastBar: number = selectBarCount(state) - 1;
  return {
    first: Math.min(clickedBar, shiftClickedBar, lastBar),
    last: Math.min(Math.max(clickedBar, shiftClickedBar), lastBar),
  };
}

export const selectStartBar: SelectorFn<AppState, number> = (
  state: AppState,
): number => selectMarkedBars(state).first;

export function selectIsBarMarked(state: AppState, bar: number): boolean {
  const {first, last}: BarRange = selectMarkedBars(state);
  return isInInterval(bar, {lower: first, upper: last});
}

function repeatedBars(state: AppState): BarRange | null {
  switch (selectLoopMode(state)) {
    case LoopMode.Off:
      return null;
    case LoopMode.Song:
      return {first: 0, last: selectBarCount(state) - 1};
    case LoopMode.Bars:
      return selectMarkedBars(state);
  }
}

// The player reads the rest for every column, and no component does: they make new objects each time.
function songRoute(state: AppState): SongRoute {
  return {
    columnsPerBar: selectColumnsPerBar(state),
    barCount: selectBarCount(state),
    repeatedBars: repeatedBars(state),
  };
}

export function selectPlayedRoute(state: AppState): SongRoute | null {
  const patternId: string | null = selectPlayingPatternId(state);
  if (patternId === null) {
    return songRoute(state);
  }

  const pattern: Pattern | undefined = selectPatternById(state, patternId);
  if (pattern === undefined) {
    return null;
  }
  const size: SongSize = patternSize(pattern);
  return {...size, repeatedBars: {first: 0, last: size.barCount - 1}};
}

export function selectPlayedHits(
  state: AppState,
  {bar, position}: SongColumn,
): HitSound[] {
  const patternId: string | null = selectPlayingPatternId(state);
  if (patternId === null) {
    return selectHitsInColumn(state, {bar, position});
  }

  const pattern: Pattern | undefined = selectPatternById(state, patternId);
  if (pattern === undefined) {
    return [];
  }
  const column: number = columnNumber(
    {bar, position},
    patternSize(pattern).columnsPerBar,
  );
  return pattern.hits.filter((hit: PatternHit) => hit.column === column);
}

export function selectStartColumn(state: AppState): SongColumn | null {
  if (selectPlayingPatternId(state) !== null) {
    return {bar: 0, position: 0};
  }
  return selectIsPlaying(state)
    ? {bar: selectStartBar(state), position: 0}
    : null;
}
