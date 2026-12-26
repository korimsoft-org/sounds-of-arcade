import type {SelectorFn} from 'korimsoft-slizz';
import {drums} from '../drums/drums.ts';
import type {SongColumn} from '../playback/song-column.ts';
import type {AppState} from '../store/store.ts';
import {type Hit, type Place, type TrackLine, hitAt} from '../track/track.ts';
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

const secondsPerMinute: number = 60;

export const selectSecondsPerColumn: SelectorFn<AppState, number> = (
  state: AppState,
): number =>
  secondsPerMinute /
  (selectBeatsPerMinute(state) *
    sixteenthsPerTempoBeat(selectTimeSignature(state)));

export function selectHitsInColumn(state: AppState, column: SongColumn): Hit[] {
  return drums
    .map((drum: TrackLine) => selectHitAt(state, {key: drum.key, ...column}))
    .filter((hit: Hit | undefined) => hit !== undefined);
}

export const selectCanUndo: SelectorFn<AppState, boolean> = (
  state: AppState,
): boolean => canUndo(state.song);
