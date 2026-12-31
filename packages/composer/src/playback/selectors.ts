import {createSelector} from '@reduxjs/toolkit';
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
import {
  type HitSound,
  type HitsInColumn,
  type SongColumn,
  columnNumber,
} from '../track/track.ts';
import {
  LoopMode,
  type Playback,
  PlaybackSource,
  type PlayingPart,
} from './playbackSlice.ts';
import type {BarRange, SongRoute} from './song-column.ts';

export const selectPlayingPart: SelectorFn<AppState, PlayingPart | null> = (
  state: AppState,
): PlayingPart | null => state.playback.playingPart;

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

export const selectSongJumpCount: SelectorFn<AppState, number | null> = (
  state: AppState,
): number | null => (selectIsPlaying(state) ? selectJumpCount(state) : null);

// A shortened song can have lost the marked bars: its last bar stands in for them.
export const selectMarkedBars: SelectorFn<AppState, BarRange> = createSelector(
  [
    (state: AppState): number => state.playback.clickedBar,
    (state: AppState): number => state.playback.shiftClickedBar,
    selectBarCount,
  ],
  (clickedBar: number, shiftClickedBar: number, barCount: number): BarRange => {
    const lastBar: number = barCount - 1;
    return {
      first: Math.min(clickedBar, shiftClickedBar, lastBar),
      last: Math.min(Math.max(clickedBar, shiftClickedBar), lastBar),
    };
  },
);

export const selectStartBar: SelectorFn<AppState, number> = (
  state: AppState,
): number => selectMarkedBars(state).first;

export function selectIsBarMarked(state: AppState, bar: number): boolean {
  const {first, last}: BarRange = selectMarkedBars(state);
  return isInInterval(bar, {lower: first, upper: last});
}

const selectSongRoute: SelectorFn<AppState, SongRoute> = createSelector(
  [selectLoopMode, selectMarkedBars, selectColumnsPerBar, selectBarCount],
  (
    loopMode: LoopMode,
    markedBars: BarRange,
    columnsPerBar: number,
    barCount: number,
  ): SongRoute => {
    const repeatedBars: Record<LoopMode, BarRange | null> = {
      [LoopMode.Off]: null,
      [LoopMode.Song]: {first: 0, last: barCount - 1},
      [LoopMode.Bars]: markedBars,
    };
    return {columnsPerBar, barCount, repeatedBars: repeatedBars[loopMode]};
  },
);

function selectPlayingPattern(state: AppState): Pattern | undefined {
  const patternId: string | null = selectPlayingPatternId(state);
  return patternId === null ? undefined : selectPatternById(state, patternId);
}

function patternRoute(pattern: Pattern): SongRoute {
  const size: SongSize = patternSize(pattern);
  return {...size, repeatedBars: {first: 0, last: size.barCount - 1}};
}

export const selectPlayedRoute: SelectorFn<AppState, SongRoute | null> =
  createSelector(
    [selectPlayingPatternId, selectPlayingPattern, selectSongRoute],
    (
      patternId: string | null,
      pattern: Pattern | undefined,
      songRoute: SongRoute,
    ): SongRoute | null => {
      if (patternId === null) {
        return songRoute;
      }
      return pattern === undefined ? null : patternRoute(pattern);
    },
  );

function patternHitsInColumn(pattern: Pattern): HitsInColumn {
  const {columnsPerBar}: SongSize = patternSize(pattern);
  return (songColumn: SongColumn): HitSound[] => {
    const column: number = columnNumber(songColumn, columnsPerBar);
    return pattern.hits.filter((hit: PatternHit) => hit.column === column);
  };
}

export const selectPlayedHits: SelectorFn<AppState, HitsInColumn> =
  createSelector(
    [selectPlayingPatternId, selectPlayingPattern, selectHitsInColumn],
    (
      patternId: string | null,
      pattern: Pattern | undefined,
      songHitsInColumn: HitsInColumn,
    ): HitsInColumn => {
      if (patternId === null) {
        return songHitsInColumn;
      }
      return pattern === undefined ? () => [] : patternHitsInColumn(pattern);
    },
  );

export const selectStartColumn: SelectorFn<AppState, SongColumn | null> =
  createSelector(
    [selectPlayingPart, selectStartBar],
    (playingPart: PlayingPart | null, startBar: number): SongColumn | null => {
      if (playingPart === null) {
        return null;
      }
      return playingPart.source === PlaybackSource.Pattern
        ? {bar: 0, position: 0}
        : {bar: startBar, position: 0};
    },
  );
