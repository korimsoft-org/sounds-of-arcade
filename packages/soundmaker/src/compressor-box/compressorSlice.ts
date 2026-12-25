import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {
  type CompressorField,
  type CompressorSettings,
  initialCompressor,
  withCompressorValue,
} from './settings.ts';

type CompressorValue = {
  field: CompressorField;
  value: number;
};

export const compressorSlice = createSlice({
  name: 'compressor',
  initialState: initialCompressor,
  reducers: {
    compressorSwitched(
      state: CompressorSettings,
      action: PayloadAction<boolean>,
    ): CompressorSettings {
      return {...state, active: action.payload};
    },
    compressorValueSet(
      state: CompressorSettings,
      action: PayloadAction<CompressorValue>,
    ): CompressorSettings {
      return withCompressorValue(
        state,
        action.payload.field,
        action.payload.value,
      );
    },
  },
});

export const {compressorSwitched, compressorValueSet} = compressorSlice.actions;
