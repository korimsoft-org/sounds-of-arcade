import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import type {RowId} from '../row/row-id.ts';

export const BoxName = {
  Oscillator: 'oscillator',
  Pitch: 'pitch',
  Envelope: 'envelope',
} as const;

export type BoxName = (typeof BoxName)[keyof typeof BoxName];

// A box of one row, such as the pitch box of the second row.
export type RowBox = {
  rowId: RowId;
  box: BoxName;
};

export type OpenBox = {
  openBox: RowBox | null;
};

const initialOpenBox: OpenBox = {openBox: null};

export const openBoxSlice = createSlice({
  name: 'openBox',
  initialState: initialOpenBox,
  reducers: {
    boxOpened(state: OpenBox, action: PayloadAction<RowBox>): void {
      state.openBox = action.payload;
    },
    boxClosed(state: OpenBox): void {
      state.openBox = null;
    },
  },
});

export const {boxOpened, boxClosed} = openBoxSlice.actions;
