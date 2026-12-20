import {useMemo} from 'react';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch} from '../store/store.ts';
import {
  gateSet,
  stageBendSet,
  stageSecondsSet,
  sustainSet,
} from './envelopeSlice.ts';
import {selectEnvelopeSettings} from './selectors.ts';
import type {EnvelopeSettings, EnvelopeStage} from './settings.ts';

export type EnvelopeBoxActions = {
  setStageSeconds: (stage: EnvelopeStage, seconds: number) => void;
  setStageBend: (stage: EnvelopeStage, bend: number) => void;
  setSustain: (level: number) => void;
  setGate: (seconds: number) => void;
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
      setStageBend: (stage: EnvelopeStage, bend: number): void => {
        dispatch(stageBendSet({stage, bend}));
      },
      setSustain: (level: number): void => {
        dispatch(sustainSet(level));
      },
      setGate: (seconds: number): void => {
        dispatch(gateSet(seconds));
      },
    }),
    [dispatch],
  );

  return {settings, actions};
}
