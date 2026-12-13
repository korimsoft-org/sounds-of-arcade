import {type Dispatch, type SetStateAction, useMemo, useState} from 'react';
import type {Oscillator, Wave} from 'sounds-of-arcade-synth';
import type {FrequencyScale} from './frequency-scale.ts';
import {
  type OscillatorSettings,
  initialSettings,
  toOscillator,
  withFrequency,
  withLowerBound,
  withUpperBound,
} from './settings.ts';

export type OscillatorBoxActions = {
  pickWave: (wave: Wave) => void;
  setFrequency: (hertz: number) => void;
  setScale: (scale: FrequencyScale) => void;
  setLowerBound: (hertz: number) => void;
  setUpperBound: (hertz: number) => void;
  setAmplitude: (amplitude: number) => void;
  setPhase: (phase: number) => void;
  setDuty: (duty: number) => void;
};

export type OscillatorBoxState = {
  settings: OscillatorSettings;
  oscillator: Oscillator;
  actions: OscillatorBoxActions;
};

type SetSettings = Dispatch<SetStateAction<OscillatorSettings>>;

type HertzChange = (
  settings: OscillatorSettings,
  hertz: number,
) => OscillatorSettings;

function fieldSetter<Key extends keyof OscillatorSettings>(
  setSettings: SetSettings,
  key: Key,
): (value: OscillatorSettings[Key]) => void {
  return (value: OscillatorSettings[Key]): void =>
    setSettings((current: OscillatorSettings) => ({...current, [key]: value}));
}

function hertzSetter(
  setSettings: SetSettings,
  change: HertzChange,
): (hertz: number) => void {
  return (hertz: number): void =>
    setSettings((current: OscillatorSettings) => change(current, hertz));
}

export function useOscillatorBox(): OscillatorBoxState {
  const [settings, setSettings] = useState<OscillatorSettings>(initialSettings);

  const oscillator: Oscillator = useMemo(
    (): Oscillator => toOscillator(settings),
    [settings],
  );

  const actions: OscillatorBoxActions = useMemo(
    (): OscillatorBoxActions => ({
      pickWave: fieldSetter(setSettings, 'wave'),
      setFrequency: hertzSetter(setSettings, withFrequency),
      setScale: (scale: FrequencyScale): void =>
        setSettings((current: OscillatorSettings) => ({
          ...current,
          range: {...current.range, scale},
        })),
      setLowerBound: hertzSetter(setSettings, withLowerBound),
      setUpperBound: hertzSetter(setSettings, withUpperBound),
      setAmplitude: fieldSetter(setSettings, 'amplitude'),
      setPhase: fieldSetter(setSettings, 'phase'),
      setDuty: fieldSetter(setSettings, 'duty'),
    }),
    [],
  );

  return {settings, oscillator, actions};
}
