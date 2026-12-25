import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import type {SoundConfig} from '../save-export/sound-config.ts';
import {soundOpened} from './sound-opened.ts';

export type OpenSound = {
  // The checked file, while the person is asked whether it may replace the design.
  waitingConfig: SoundConfig | null;
  refusal: string | null;
};

const initialOpenSound: OpenSound = {waitingConfig: null, refusal: null};

export const openSoundSlice = createSlice({
  name: 'openSound',
  initialState: initialOpenSound,
  reducers: {
    replaceAsked(
      _state: OpenSound,
      action: PayloadAction<SoundConfig>,
    ): OpenSound {
      return {waitingConfig: action.payload, refusal: null};
    },
    replaceCancelled(state: OpenSound): void {
      state.waitingConfig = null;
    },
    fileRefused(_state: OpenSound, action: PayloadAction<string>): OpenSound {
      return {waitingConfig: null, refusal: action.payload};
    },
    refusalClosed(state: OpenSound): void {
      state.refusal = null;
    },
  },
  extraReducers: builder => {
    builder.addCase(soundOpened, (): OpenSound => initialOpenSound);
  },
});

export const {replaceAsked, replaceCancelled, fileRefused, refusalClosed} =
  openSoundSlice.actions;
