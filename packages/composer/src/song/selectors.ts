import type {SelectorFn} from 'korimsoft-slizz';
import type {RootState} from '../store/store.ts';
import {type Hit, type Place, hitAt} from '../track/track.ts';
import {canUndo} from '../undo/undoable.ts';
import type {SongState} from './songSlice.ts';
import {
  type TimeSignature,
  sixteenthsPerBar,
  sixteenthsPerBeat,
} from './time-signature.ts';

const selectSong: SelectorFn<RootState, SongState> = (
  state: RootState,
): SongState => state.song.present;

export const selectTimeSignature: SelectorFn<RootState, TimeSignature> = (
  state: RootState,
): TimeSignature => selectSong(state).timeSignature;

export const selectBeatsPerMinute: SelectorFn<RootState, number> = (
  state: RootState,
): number => selectSong(state).beatsPerMinute;

export const selectBarCount: SelectorFn<RootState, number> = (
  state: RootState,
): number => selectSong(state).bars;

export const selectColumnsPerBar: SelectorFn<RootState, number> = (
  state: RootState,
): number => sixteenthsPerBar(selectTimeSignature(state));

export const selectColumnsPerBeat: SelectorFn<RootState, number> = (
  state: RootState,
): number => sixteenthsPerBeat(selectTimeSignature(state));

export function selectHitAt(state: RootState, place: Place): Hit | undefined {
  return hitAt(selectSong(state).drumTrack, place);
}

export const selectCanUndo: SelectorFn<RootState, boolean> = (
  state: RootState,
): boolean => canUndo(state.song);
