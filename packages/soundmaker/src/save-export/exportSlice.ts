import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {type OpenedSound, soundOpened} from '../open-sound/sound-opened.ts';

export type Export = {
  isDialogOpen: boolean;
  name: string;
  isWavPicked: boolean;
  isJsonPicked: boolean;
};

export const initialExport: Export = {
  isDialogOpen: false,
  name: 'sound',
  isWavPicked: true,
  isJsonPicked: true,
};

export const exportSlice = createSlice({
  name: 'export',
  initialState: initialExport,
  reducers: {
    exportDialogOpened(state: Export): void {
      state.isDialogOpen = true;
    },
    exportDialogClosed(state: Export): void {
      state.isDialogOpen = false;
    },
    nameTyped(state: Export, action: PayloadAction<string>): void {
      state.name = action.payload;
    },
    wavPicked(state: Export, action: PayloadAction<boolean>): void {
      state.isWavPicked = action.payload;
    },
    jsonPicked(state: Export, action: PayloadAction<boolean>): void {
      state.isJsonPicked = action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(
      soundOpened,
      (state: Export, action: PayloadAction<OpenedSound>): void => {
        state.name = action.payload.config.name;
      },
    );
  },
});

export const {
  exportDialogOpened,
  exportDialogClosed,
  nameTyped,
  wavPicked,
  jsonPicked,
} = exportSlice.actions;
