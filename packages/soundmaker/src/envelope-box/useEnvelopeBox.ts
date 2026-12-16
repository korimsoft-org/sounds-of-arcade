import {useMemo} from 'react';
import type {Curve} from 'sounds-of-arcade-synth';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch} from '../store/store.ts';
import {
  curveSet,
  gateSet,
  sampleRatePicked,
  stageSecondsSet,
  sustainSet,
} from './envelopeSlice.ts';
import {selectEnvelopeSettings} from './selectors.ts';
import type {EnvelopeSettings, EnvelopeStage, SampleRate} from './settings.ts';

export type EnvelopeBoxActions = {
  setStageSeconds: (stage: EnvelopeStage, seconds: number) => void;
  setCurve: (stage: EnvelopeStage, curve: Curve) => void;
  setSustain: (level: number) => void;
  setGate: (seconds: number) => void;
  pickSampleRate: (sampleRate: SampleRate) => void;
};

export type EnvelopeBoxState = {
  settings: EnvelopeSettings;
  actions: EnvelopeBoxActions;
};

export function useEnvelopeBox(): EnvelopeBoxState {
  const settings: EnvelopeSettings = useAppSelector(selectEnvelopeSettings);
  const dispatch: AppDispatch = useAppDispatch();

  const actions: EnvelopeBoxActions = useMemo(
    (): EnvelopeBoxActions => ({
      setStageSeconds: (stage: EnvelopeStage, seconds: number): void => {
        dispatch(stageSecondsSet({stage, seconds}));
      },
      setCurve: (stage: EnvelopeStage, curve: Curve): void => {
        dispatch(curveSet({stage, curve}));
      },
      setSustain: (level: number): void => {
        dispatch(sustainSet(level));
      },
      setGate: (seconds: number): void => {
        dispatch(gateSet(seconds));
      },
      pickSampleRate: (sampleRate: SampleRate): void => {
        dispatch(sampleRatePicked(sampleRate));
      },
    }),
    [dispatch],
  );

  return {settings, actions};
}
