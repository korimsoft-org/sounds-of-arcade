import {useMemo} from 'react';
import type {Wave} from 'sounds-of-arcade-synth';
import type {RowId} from '../row/row-id.ts';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch, RootState} from '../store/store.ts';
import {
  amplitudeSet,
  dutySet,
  frequencySet,
  lengthSet,
  lowerBoundSet,
  phaseSet,
  seedSet,
  upperBoundSet,
  wavePicked,
} from './oscillatorSlice.ts';
import {selectOscillatorSettings} from './selectors.ts';
import type {OscillatorSettings} from './settings.ts';

export type OscillatorBoxActions = {
  pickWave: (wave: Wave) => void;
  setFrequency: (hertz: number) => void;
  setLowerBound: (hertz: number) => void;
  setUpperBound: (hertz: number) => void;
  setAmplitude: (amplitude: number) => void;
  setPhase: (phase: number) => void;
  setDuty: (duty: number) => void;
  setSeed: (seed: number) => void;
  setLength: (seconds: number) => void;
};

export type OscillatorBoxState = {
  settings: OscillatorSettings | undefined;
  actions: OscillatorBoxActions;
};

export function useOscillatorBox(rowId: RowId): OscillatorBoxState {
  const settings: OscillatorSettings | undefined = useAppSelector(
    (state: RootState) => selectOscillatorSettings(state, rowId),
  );
  const dispatch: AppDispatch = useAppDispatch();

  const actions: OscillatorBoxActions = useMemo(
    (): OscillatorBoxActions => ({
      pickWave: (wave: Wave): void => {
        dispatch(wavePicked({rowId, value: wave}));
      },
      setFrequency: (hertz: number): void => {
        dispatch(frequencySet({rowId, value: hertz}));
      },
      setLowerBound: (hertz: number): void => {
        dispatch(lowerBoundSet({rowId, value: hertz}));
      },
      setUpperBound: (hertz: number): void => {
        dispatch(upperBoundSet({rowId, value: hertz}));
      },
      setAmplitude: (amplitude: number): void => {
        dispatch(amplitudeSet({rowId, value: amplitude}));
      },
      setPhase: (phase: number): void => {
        dispatch(phaseSet({rowId, value: phase}));
      },
      setDuty: (duty: number): void => {
        dispatch(dutySet({rowId, value: duty}));
      },
      setSeed: (seed: number): void => {
        dispatch(seedSet({rowId, value: seed}));
      },
      setLength: (seconds: number): void => {
        dispatch(lengthSet({rowId, value: seconds}));
      },
    }),
    [dispatch, rowId],
  );

  return {settings, actions};
}
