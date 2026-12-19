import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import type {Wave} from 'sounds-of-arcade-synth';
import {
  type OscillatorSettings,
  initialSettings,
  withAmplitude,
  withDuty,
  withFrequency,
  withLowerBound,
  withPhase,
  withSeed,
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
    ): OscillatorSettings {
      return withAmplitude(state, action.payload);
    },
    phaseSet(
      state: OscillatorSettings,
      action: PayloadAction<number>,
    ): OscillatorSettings {
      return withPhase(state, action.payload);
    },
    dutySet(
      state: OscillatorSettings,
      action: PayloadAction<number>,
    ): OscillatorSettings {
      return withDuty(state, action.payload);
    },
    seedSet(
      state: OscillatorSettings,
      action: PayloadAction<number>,
    ): OscillatorSettings {
      return withSeed(state, action.payload);
    },
  },
});

export const {
  wavePicked,
  frequencySet,
  lowerBoundSet,
  upperBoundSet,
  amplitudeSet,
  phaseSet,
  dutySet,
  seedSet,
} = oscillatorSlice.actions;
