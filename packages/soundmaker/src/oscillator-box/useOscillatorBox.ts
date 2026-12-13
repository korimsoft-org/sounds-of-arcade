import {useMemo, useState} from 'react';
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

export type OscillatorBox = {
  settings: OscillatorSettings;
  oscillator: Oscillator;
  actions: OscillatorBoxActions;
};

export function useOscillatorBox(): OscillatorBox {
  const [settings, setSettings] = useState<OscillatorSettings>(initialSettings);

  const oscillator: Oscillator = useMemo(
    (): Oscillator => toOscillator(settings),
    [settings],
  );

  const actions: OscillatorBoxActions = useMemo(
    (): OscillatorBoxActions => ({
      pickWave: (wave: Wave): void =>
        setSettings((current: OscillatorSettings) => ({...current, wave})),
      setFrequency: (hertz: number): void =>
        setSettings((current: OscillatorSettings) =>
          withFrequency(current, hertz),
        ),
      setScale: (scale: FrequencyScale): void =>
        setSettings((current: OscillatorSettings) => ({
          ...current,
          range: {...current.range, scale},
        })),
      setLowerBound: (hertz: number): void =>
        setSettings((current: OscillatorSettings) =>
          withLowerBound(current, hertz),
        ),
      setUpperBound: (hertz: number): void =>
        setSettings((current: OscillatorSettings) =>
          withUpperBound(current, hertz),
        ),
      setAmplitude: (amplitude: number): void =>
        setSettings((current: OscillatorSettings) => ({...current, amplitude})),
      setPhase: (phase: number): void =>
        setSettings((current: OscillatorSettings) => ({...current, phase})),
      setDuty: (duty: number): void =>
        setSettings((current: OscillatorSettings) => ({...current, duty})),
    }),
    [],
  );

  return {settings, oscillator, actions};
}
