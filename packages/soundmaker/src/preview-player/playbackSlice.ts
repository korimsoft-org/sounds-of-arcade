import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {type Interval, clamp} from 'korimsoft-korimath';

export type Playback = {
  isPlaying: boolean;
  isLooping: boolean;
  loopPause: number;
};

export const loopPauseLimits: Interval = {lower: 0, upper: 5};

export const initialPlayback: Playback = {
  isPlaying: false,
  isLooping: false,
  loopPause: 0.25,
};

export const playbackSlice = createSlice({
  name: 'playback',
  initialState: initialPlayback,
  reducers: {
    playbackStarted(state: Playback): void {
      state.isPlaying = true;
    },
    playbackEnded(state: Playback): void {
      state.isPlaying = false;
    },
    loopSwitched(state: Playback, action: PayloadAction<boolean>): void {
      state.isLooping = action.payload;
    },
    loopPauseSet(state: Playback, action: PayloadAction<number>): void {
      state.loopPause = clamp(
        action.payload,
        loopPauseLimits.lower,
        loopPauseLimits.upper,
      );
    },
  },
});

export const {playbackStarted, playbackEnded, loopSwitched, loopPauseSet} =
  playbackSlice.actions;
