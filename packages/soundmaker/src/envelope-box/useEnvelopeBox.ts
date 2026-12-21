import {useMemo} from 'react';
import type {RowId} from '../row/row-id.ts';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch, RootState} from '../store/store.ts';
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
  settings: EnvelopeSettings | undefined;
  actions: EnvelopeBoxActions;
};

export function useEnvelopeBox(rowId: RowId): EnvelopeBoxState {
  const settings: EnvelopeSettings | undefined = useAppSelector(
    (state: RootState) => selectEnvelopeSettings(state, rowId),
  );
  const dispatch: AppDispatch = useAppDispatch();

  const actions: EnvelopeBoxActions = useMemo(
    (): EnvelopeBoxActions => ({
      setStageSeconds: (stage: EnvelopeStage, seconds: number): void => {
        dispatch(stageSecondsSet({rowId, stage, seconds}));
      },
      setStageBend: (stage: EnvelopeStage, bend: number): void => {
        dispatch(stageBendSet({rowId, stage, bend}));
      },
      setSustain: (level: number): void => {
        dispatch(sustainSet({rowId, value: level}));
      },
      setGate: (seconds: number): void => {
        dispatch(gateSet({rowId, value: seconds}));
      },
    }),
    [dispatch, rowId],
  );

  return {settings, actions};
}
