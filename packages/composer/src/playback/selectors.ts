import {isInInterval} from 'korimsoft-korimath';
import type {SelectorFn} from 'korimsoft-slizz';
import {selectBarCount, selectColumnsPerBar} from '../song/selectors.ts';
import type {AppState} from '../store/store.ts';
import {LoopMode, type Playback} from './playbackSlice.ts';
import type {BarRange, SongRoute} from './song-column.ts';

export const selectIsPlaying: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => state.playback.isPlaying;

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

// Read by the player for every column, never by a component: it is a new object each time.
export function selectSongRoute(state: AppState): SongRoute {
  return {
    columnsPerBar: selectColumnsPerBar(state),
    barCount: selectBarCount(state),
    repeatedBars: repeatedBars(state),
  };
}
