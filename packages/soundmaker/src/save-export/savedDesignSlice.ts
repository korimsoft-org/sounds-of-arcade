import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {initialCompressor} from '../compressor-box/settings.ts';
import {initialMasterLevel} from '../mixer/masterLevelSlice.ts';
import {type OpenedSound, soundOpened} from '../open-sound/sound-opened.ts';
import {openingRow, toRowSettings} from '../row/settings.ts';
import {initialSampleRate} from '../sound/sampleRateSlice.ts';
import type {SoundDesign} from './sound-config.ts';

const openingDesign: SoundDesign = {
  rows: [toRowSettings(openingRow('opening'))],
  masterLevel: initialMasterLevel,
  compressor: initialCompressor,
  sampleRate: initialSampleRate,
};

// The design last exported as JSON or opened: only a design that differs from it is lost when a file replaces it.
export const savedDesignSlice = createSlice({
  name: 'savedDesign',
  initialState: openingDesign,
  reducers: {
    designSaved(
      _state: SoundDesign,
      action: PayloadAction<SoundDesign>,
    ): SoundDesign {
      return action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(
      soundOpened,
      (
        _state: SoundDesign,
        action: PayloadAction<OpenedSound>,
      ): SoundDesign => {
        const {rows, masterLevel, compressor, sampleRate}: SoundDesign =
          action.payload.config;
        return {rows, masterLevel, compressor, sampleRate};
      },
    );
  },
});

export const {designSaved} = savedDesignSlice.actions;
