import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import type {Wave} from 'sounds-of-arcade-synth';
import type {RowValue} from '../row/row-id.ts';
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
    wavePicked(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<Wave>>,
    ): void {
      state.wave = action.payload.value;
    },
    frequencySet(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<number>>,
    ): OscillatorSettings {
      return withFrequency(state, action.payload.value);
    },
    lowerBoundSet(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<number>>,
    ): OscillatorSettings {
      return withLowerBound(state, action.payload.value);
    },
    upperBoundSet(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<number>>,
    ): OscillatorSettings {
      return withUpperBound(state, action.payload.value);
    },
    amplitudeSet(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<number>>,
    ): OscillatorSettings {
      return withAmplitude(state, action.payload.value);
    },
    phaseSet(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<number>>,
    ): OscillatorSettings {
      return withPhase(state, action.payload.value);
    },
    dutySet(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<number>>,
    ): OscillatorSettings {
      return withDuty(state, action.payload.value);
    },
    seedSet(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<number>>,
    ): OscillatorSettings {
      return withSeed(state, action.payload.value);
    },
    slideSwitched(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<boolean>>,
    ): OscillatorSettings {
      return withSlideActive(state, action.payload.value);
    },
    slideFrequencySet(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<number>>,
    ): OscillatorSettings {
      return withSlideFrequency(state, action.payload.value);
    },
    slideSecondsSet(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<number>>,
    ): OscillatorSettings {
      return withSlideSeconds(state, action.payload.value);
    },
    slideBendSet(
      state: OscillatorSettings,
      action: PayloadAction<RowValue<number>>,
    ): OscillatorSettings {
      return withSlideBend(state, action.payload.value);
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
