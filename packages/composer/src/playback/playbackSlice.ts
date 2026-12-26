import {type PayloadAction, createSlice} from '@reduxjs/toolkit';

export const LoopMode = {
  Off: 'off',
  Song: 'song',
  Bars: 'bars',
} as const;

export type LoopMode = (typeof LoopMode)[keyof typeof LoopMode];

export type Playback = {
  isPlaying: boolean;
  loopMode: LoopMode;
  clickedBar: number;
  // The other end of the marked bars, before or after the clicked one, or the clicked bar itself.
  shiftClickedBar: number;
  // Counts the clicks on bar numbers, so the grid follows the playhead again after each.
  jumpCount: number;
  isSoundMissing: boolean;
};

type MarkedBars = {
  from: number;
  to: number;
};

const initialState: Playback = {
  isPlaying: false,
  loopMode: LoopMode.Song,
  clickedBar: 0,
  shiftClickedBar: 0,
  jumpCount: 0,
  isSoundMissing: false,
};

export const playbackSlice = createSlice({
  name: 'playback',
  initialState,
  reducers: {
    playbackStarted(state: Playback): void {
      state.isPlaying = true;
    },
    playbackEnded(state: Playback): void {
      state.isPlaying = false;
    },
    loopModeToggled(state: Playback, action: PayloadAction<LoopMode>): void {
      state.loopMode =
        state.loopMode === action.payload ? LoopMode.Off : action.payload;
    },
    barClicked(state: Playback, action: PayloadAction<number>): void {
      state.clickedBar = action.payload;
      state.shiftClickedBar = action.payload;
      state.jumpCount += 1;
    },
    barsDragged(state: Playback, action: PayloadAction<MarkedBars>): void {
      state.clickedBar = action.payload.from;
      state.shiftClickedBar = action.payload.to;
    },
    barShiftClicked(state: Playback, action: PayloadAction<number>): void {
      state.shiftClickedBar = action.payload;
    },
    soundsLoaded(state: Playback): void {
      state.isSoundMissing = false;
    },
    soundsFailed(state: Playback): void {
      state.isPlaying = false;
      state.isSoundMissing = true;
    },
  },
});

export const {
  playbackStarted,
  playbackEnded,
  loopModeToggled,
  barClicked,
  barsDragged,
  barShiftClicked,
  soundsLoaded,
  soundsFailed,
} = playbackSlice.actions;
