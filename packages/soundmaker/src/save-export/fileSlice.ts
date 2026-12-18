import {type PayloadAction, createSlice} from '@reduxjs/toolkit';

export type SoundFile = {
  name: string;
};

export const initialFile: SoundFile = {
  name: 'sound',
};

export const fileSlice = createSlice({
  name: 'file',
  initialState: initialFile,
  reducers: {
    nameTyped(state: SoundFile, action: PayloadAction<string>): void {
      state.name = action.payload;
    },
  },
});

export const {nameTyped} = fileSlice.actions;
