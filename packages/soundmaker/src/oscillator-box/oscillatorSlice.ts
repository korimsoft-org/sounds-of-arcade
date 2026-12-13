import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import type {Wave} from 'sounds-of-arcade-synth';
import type {FrequencyScale} from './frequency-scale.ts';
import {
  type OscillatorSettings,
  initialSettings,
  withFrequency,
  withLowerBound,
  withUpperBound,
} from './settings.ts';

export const oscillatorSlice = createSlice({
  name: 'oscillator',
  initialState: initialSettings,
  reducers: {
    wavePicked(state: OscillatorSettings, action: PayloadAction<Wave>): void {
      state.wave = action.payload;
    },
    frequencySet(
      state: OscillatorSettings,
      action: PayloadAction<number>,
    ): OscillatorSettings {
      return withFrequency(state, action.payload);
    },
    scaleSet(
      state: OscillatorSettings,
      action: PayloadAction<FrequencyScale>,
    ): void {
      state.range.scale = action.payload;
    },
    lowerBoundSet(
      state: OscillatorSettings,
      action: PayloadAction<number>,
    ): OscillatorSettings {
      return withLowerBound(state, action.payload);
    },
    upperBoundSet(
      state: OscillatorSettings,
      action: PayloadAction<number>,
    ): OscillatorSettings {
      return withUpperBound(state, action.payload);
    },
    amplitudeSet(
      state: OscillatorSettings,
      action: PayloadAction<number>,
    ): void {
      state.amplitude = action.payload;
    },
    phaseSet(state: OscillatorSettings, action: PayloadAction<number>): void {
      state.phase = action.payload;
    },
    dutySet(state: OscillatorSettings, action: PayloadAction<number>): void {
      state.duty = action.payload;
    },
  },
});

export const {
  wavePicked,
  frequencySet,
  scaleSet,
  lowerBoundSet,
  upperBoundSet,
  amplitudeSet,
  phaseSet,
  dutySet,
} = oscillatorSlice.actions;
