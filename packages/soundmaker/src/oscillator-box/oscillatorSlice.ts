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
  withSlideActive,
  withSlideBend,
  withSlideFrequency,
  withSlideSeconds,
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
    slideSwitched(
      state: OscillatorSettings,
      action: PayloadAction<boolean>,
    ): OscillatorSettings {
      return withSlideActive(state, action.payload);
    },
    slideFrequencySet(
      state: OscillatorSettings,
      action: PayloadAction<number>,
    ): OscillatorSettings {
      return withSlideFrequency(state, action.payload);
    },
    slideSecondsSet(
      state: OscillatorSettings,
      action: PayloadAction<number>,
    ): OscillatorSettings {
      return withSlideSeconds(state, action.payload);
    },
    slideBendSet(
      state: OscillatorSettings,
      action: PayloadAction<number>,
    ): OscillatorSettings {
      return withSlideBend(state, action.payload);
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
  slideSwitched,
  slideFrequencySet,
  slideSecondsSet,
  slideBendSet,
} = oscillatorSlice.actions;
