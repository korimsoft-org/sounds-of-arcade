import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {levelWithinLimits} from './settings.ts';

const initialMasterLevel: number = 1;

export const masterLevelSlice = createSlice({
  name: 'masterLevel',
  initialState: initialMasterLevel,
  reducers: {
    masterLevelSet(_state: number, action: PayloadAction<number>): number {
      return levelWithinLimits(action.payload);
    },
  },
});

export const {masterLevelSet} = masterLevelSlice.actions;
