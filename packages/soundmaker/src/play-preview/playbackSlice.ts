import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {type Interval, clamp} from 'korimsoft-korimath';

export type Playback = {
  playing: boolean;
  looping: boolean;
  loopPause: number;
};

export const loopPauseLimits: Interval = {lower: 0, upper: 5};

export const initialPlayback: Playback = {
  playing: false,
  looping: false,
  loopPause: 0.25,
};

export const playbackSlice = createSlice({
  name: 'playback',
  initialState: initialPlayback,
  reducers: {
    playbackStarted(state: Playback): void {
      state.playing = true;
    },
    playbackEnded(state: Playback): void {
      state.playing = false;
    },
    loopSwitched(state: Playback, action: PayloadAction<boolean>): void {
      state.looping = action.payload;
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
