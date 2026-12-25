import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {type OpenedSound, soundOpened} from '../open-sound/sound-opened.ts';
import {levelWithinLimits} from './settings.ts';

export const initialMasterLevel: number = 1;

export const masterLevelSlice = createSlice({
  name: 'masterLevel',
  initialState: initialMasterLevel,
  reducers: {
    masterLevelSet(_state: number, action: PayloadAction<number>): number {
      return levelWithinLimits(action.payload);
    },
  },
  extraReducers: builder => {
    builder.addCase(
      soundOpened,
      (_state: number, action: PayloadAction<OpenedSound>): number =>
        action.payload.config.masterLevel,
    );
  },
});

export const {masterLevelSet} = masterLevelSlice.actions;
