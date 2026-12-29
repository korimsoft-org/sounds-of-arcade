import {type PayloadAction, createSlice} from '@reduxjs/toolkit';

export const LoopMode = {
  Off: 'off',
  Song: 'song',
  Bars: 'bars',
} as const;

export type LoopMode = (typeof LoopMode)[keyof typeof LoopMode];

export const PlaybackSource = {
  Song: 'song',
  Pattern: 'pattern',
} as const;

export type PlaybackSource =
  (typeof PlaybackSource)[keyof typeof PlaybackSource];

export type PlayingPart =
  | {source: typeof PlaybackSource.Song}
  | {source: typeof PlaybackSource.Pattern; patternId: string};

export type Playback = {
  playingPart: PlayingPart | null;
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
  playingPart: null,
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
      state.playingPart = {source: PlaybackSource.Song};
    },
    patternStarted(state: Playback, action: PayloadAction<string>): void {
      state.playingPart = {
        source: PlaybackSource.Pattern,
        patternId: action.payload,
      };
    },
    playbackEnded(state: Playback): void {
      state.playingPart = null;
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
      state.playingPart = null;
      state.isSoundMissing = true;
    },
  },
});

export const {
  playbackStarted,
  patternStarted,
  playbackEnded,
  loopModeToggled,
  barClicked,
  barsDragged,
  barShiftClicked,
  soundsLoaded,
  soundsFailed,
} = playbackSlice.actions;
