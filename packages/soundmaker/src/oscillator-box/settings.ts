import {type Oscillator, Wave, constantFrequency} from 'sounds-of-arcade-synth';
import {type FrequencyRange, FrequencyScale} from './frequency-scale.ts';

export type OscillatorSettings = {
  wave: Wave;
  frequency: number;
  range: FrequencyRange;
  amplitude: number;
  phase: number;
  duty: number;
};

const audibleLimits = {lower: 20, upper: 20000} as const;

export const initialSettings: OscillatorSettings = {
  wave: Wave.Sine,
  frequency: 440,
  range: {
    lower: audibleLimits.lower,
    upper: 4000,
    scale: FrequencyScale.Logarithmic,
  },
  amplitude: 1,
  phase: 0,
  duty: 0.5,
};

function within(value: number, lower: number, upper: number): number {
  return Math.min(upper, Math.max(lower, value));
}

export function withFrequency(
  settings: OscillatorSettings,
  hertz: number,
): OscillatorSettings {
  return {
    ...settings,
    frequency: within(hertz, settings.range.lower, settings.range.upper),
  };
}

function withRange(
  settings: OscillatorSettings,
  range: FrequencyRange,
): OscillatorSettings {
  return withFrequency({...settings, range}, settings.frequency);
}

export function withLowerBound(
  settings: OscillatorSettings,
  hertz: number,
): OscillatorSettings {
  const lower: number = within(
    hertz,
    audibleLimits.lower,
    settings.range.upper,
  );

  return withRange(settings, {...settings.range, lower});
}

export function withUpperBound(
  settings: OscillatorSettings,
  hertz: number,
): OscillatorSettings {
  const upper: number = within(
    hertz,
    settings.range.lower,
    audibleLimits.upper,
  );

  return withRange(settings, {...settings.range, upper});
}

export function toOscillator(settings: OscillatorSettings): Oscillator {
  return {
    wave: settings.wave,
    cycles: constantFrequency(settings.frequency),
    phase: settings.phase,
    duty: settings.duty,
    amplitude: settings.amplitude,
  };
}
