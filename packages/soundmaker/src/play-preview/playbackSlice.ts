import {type PayloadAction, createSlice} from '@reduxjs/toolkit';

export type Playback = {
  playing: boolean;
  looping: boolean;
};

export const initialPlayback: Playback = {playing: false, looping: false};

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
  },
});

export const {playbackStarted, playbackEnded, loopSwitched} =
  playbackSlice.actions;
