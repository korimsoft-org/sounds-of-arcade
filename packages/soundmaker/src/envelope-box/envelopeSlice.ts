import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import type {Curve} from 'sounds-of-arcade-synth';
import {
  type EnvelopeSettings,
  type EnvelopeStage,
  type SampleRate,
  initialSettings,
  withGate,
  withStageSeconds,
  withSustain,
} from './settings.ts';

export type StageSeconds = {
  stage: EnvelopeStage;
  seconds: number;
};

export type StageCurve = {
  stage: EnvelopeStage;
  curve: Curve;
};

export const envelopeSlice = createSlice({
  name: 'envelope',
  initialState: initialSettings,
  reducers: {
    stageSecondsSet(
      state: EnvelopeSettings,
      action: PayloadAction<StageSeconds>,
    ): EnvelopeSettings {
      return withStageSeconds(
        state,
        action.payload.stage,
        action.payload.seconds,
      );
    },
    curveSet(state: EnvelopeSettings, action: PayloadAction<StageCurve>): void {
      state[action.payload.stage].curve = action.payload.curve;
    },
    sustainSet(
      state: EnvelopeSettings,
      action: PayloadAction<number>,
    ): EnvelopeSettings {
      return withSustain(state, action.payload);
    },
    gateSet(
      state: EnvelopeSettings,
      action: PayloadAction<number>,
    ): EnvelopeSettings {
      return withGate(state, action.payload);
    },
    sampleRatePicked(
      state: EnvelopeSettings,
      action: PayloadAction<SampleRate>,
    ): void {
      state.sampleRate = action.payload;
    },
  },
});

export const {
  stageSecondsSet,
  curveSet,
  sustainSet,
  gateSet,
  sampleRatePicked,
} = envelopeSlice.actions;
