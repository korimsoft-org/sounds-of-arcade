import {useMemo} from 'react';
import type {Wave} from 'sounds-of-arcade-synth';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch} from '../store/store.ts';
import {
  amplitudeSet,
  dutySet,
  frequencySet,
  lowerBoundSet,
  phaseSet,
  seedSet,
  slideBendSet,
  slideFrequencySet,
  slideSecondsSet,
  slideSwitched,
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
  switchSlide: (active: boolean) => void;
  setSlideFrequency: (hertz: number) => void;
  setSlideSeconds: (seconds: number) => void;
  setSlideBend: (bend: number) => void;
};

export type OscillatorBoxState = {
  settings: OscillatorSettings;
  actions: OscillatorBoxActions;
};

export function useOscillatorBox(): OscillatorBoxState {
  const settings: OscillatorSettings = useAppSelector(selectOscillatorSettings);
  const dispatch: AppDispatch = useAppDispatch();

  const actions: OscillatorBoxActions = useMemo(
    (): OscillatorBoxActions => ({
      pickWave: (wave: Wave): void => {
        dispatch(wavePicked(wave));
      },
      setFrequency: (hertz: number): void => {
        dispatch(frequencySet(hertz));
      },
      setLowerBound: (hertz: number): void => {
        dispatch(lowerBoundSet(hertz));
      },
      setUpperBound: (hertz: number): void => {
        dispatch(upperBoundSet(hertz));
      },
      setAmplitude: (amplitude: number): void => {
        dispatch(amplitudeSet(amplitude));
      },
      setPhase: (phase: number): void => {
        dispatch(phaseSet(phase));
      },
      setDuty: (duty: number): void => {
        dispatch(dutySet(duty));
      },
      setSeed: (seed: number): void => {
        dispatch(seedSet(seed));
      },
      switchSlide: (active: boolean): void => {
        dispatch(slideSwitched(active));
      },
      setSlideFrequency: (hertz: number): void => {
        dispatch(slideFrequencySet(hertz));
      },
      setSlideSeconds: (seconds: number): void => {
        dispatch(slideSecondsSet(seconds));
      },
      setSlideBend: (bend: number): void => {
        dispatch(slideBendSet(bend));
      },
    }),
    [dispatch],
  );

  return {settings, actions};
}
