import {type PayloadAction, createSlice} from '@reduxjs/toolkit';

export const BoxName = {
  Oscillator: 'oscillator',
  Pitch: 'pitch',
  Envelope: 'envelope',
} as const;

export type BoxName = (typeof BoxName)[keyof typeof BoxName];

export type OpenBox = {
  openBox: BoxName | null;
};

export const initialOpenBox: OpenBox = {openBox: null};

export const openBoxSlice = createSlice({
  name: 'openBox',
  initialState: initialOpenBox,
  reducers: {
    boxOpened(state: OpenBox, action: PayloadAction<BoxName>): void {
      state.openBox = action.payload;
    },
    boxClosed(state: OpenBox): void {
      state.openBox = null;
    },
  },
});

export const {boxOpened, boxClosed} = openBoxSlice.actions;
