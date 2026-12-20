import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {
  type EnvelopeSettings,
  type EnvelopeStage,
  type SampleRate,
  initialSettings,
  withGate,
  withStageBend,
  withStageSeconds,
  withSustain,
} from './settings.ts';

export type StageSeconds = {
  stage: EnvelopeStage;
  seconds: number;
};

export type StageBend = {
  stage: EnvelopeStage;
  bend: number;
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
    stageBendSet(
      state: EnvelopeSettings,
      action: PayloadAction<StageBend>,
    ): EnvelopeSettings {
      return withStageBend(state, action.payload.stage, action.payload.bend);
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
  stageBendSet,
  sustainSet,
  gateSet,
  sampleRatePicked,
} = envelopeSlice.actions;
