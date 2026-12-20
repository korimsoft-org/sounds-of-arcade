import {type PayloadAction, createSlice} from '@reduxjs/toolkit';

export const SampleRate = {
  Hz11025: 11025,
  Hz22050: 22050,
  Hz32000: 32000,
  Hz44100: 44100,
} as const;

export type SampleRate = (typeof SampleRate)[keyof typeof SampleRate];

export const initialSampleRate: SampleRate = SampleRate.Hz22050;

export const sampleRateSlice = createSlice({
  name: 'sampleRate',
  initialState: initialSampleRate as SampleRate,
  reducers: {
    sampleRatePicked(
      _state: SampleRate,
      action: PayloadAction<SampleRate>,
    ): SampleRate {
      return action.payload;
    },
  },
});

export const {sampleRatePicked} = sampleRateSlice.actions;
