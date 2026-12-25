import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {soundOpened} from '../open-sound/sound-opened.ts';
import type {RowId} from '../row/row-id.ts';
import {Tool} from '../toolbox/tool.ts';

export const BoxName = {
  Oscillator: 'oscillator',
  ...Tool,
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
  extraReducers: builder => {
    builder.addCase(soundOpened, (): OpenBox => initialOpenBox);
  },
});

export const {boxOpened, boxClosed} = openBoxSlice.actions;
