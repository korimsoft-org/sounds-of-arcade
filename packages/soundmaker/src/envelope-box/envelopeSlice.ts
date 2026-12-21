import {type PayloadAction, createSlice} from '@reduxjs/toolkit';
import {
  type EnvelopeSettings,
  type EnvelopeStage,
  initialSettings,
  withGate,
  withStageBend,
  withStageSeconds,
  withSustain,
} from './settings.ts';
import type {RowTarget, RowValue} from '../row/row-id.ts';

export type StageSeconds = RowTarget & {
  stage: EnvelopeStage;
  seconds: number;
};

export type StageBend = RowTarget & {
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
      action: PayloadAction<RowValue<number>>,
    ): EnvelopeSettings {
      return withSustain(state, action.payload.value);
    },
    gateSet(
      state: EnvelopeSettings,
      action: PayloadAction<RowValue<number>>,
    ): EnvelopeSettings {
      return withGate(state, action.payload.value);
    },
  },
});

export const {stageSecondsSet, stageBendSet, sustainSet, gateSet} =
  envelopeSlice.actions;
