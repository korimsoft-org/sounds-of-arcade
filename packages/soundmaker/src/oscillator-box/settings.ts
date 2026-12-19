import {type Interval, clamp} from 'korimsoft-korimath';
import {type Oscillator, Wave, constantFrequency} from 'sounds-of-arcade-synth';

export type OscillatorSettings = {
  wave: Wave;
  frequency: number;
  range: Interval;
  amplitude: number;
  phase: number;
  duty: number;
  seed: number;
};

export const audibleLimits: Interval = {lower: 20, upper: 20000};

export const unitLimits: Interval = {lower: 0, upper: 1};

export const seedLimits: Interval = {lower: 0, upper: 9999};

export const initialSettings: OscillatorSettings = {
  wave: Wave.Sine,
  frequency: 440,
  range: {lower: audibleLimits.lower, upper: 4000},
  amplitude: 1,
  phase: 0,
  duty: 0.5,
  seed: 1,
};

export function withFrequency(
  settings: OscillatorSettings,
  hertz: number,
): OscillatorSettings {
  return {
    ...settings,
    frequency: clamp(hertz, settings.range.lower, settings.range.upper),
  };
}

function withRange(
  settings: OscillatorSettings,
  range: Interval,
): OscillatorSettings {
  return withFrequency({...settings, range}, settings.frequency);
}

export function withLowerBound(
  settings: OscillatorSettings,
  hertz: number,
): OscillatorSettings {
  const lower: number = clamp(hertz, audibleLimits.lower, settings.range.upper);

  return withRange(settings, {...settings.range, lower});
}

export function withUpperBound(
  settings: OscillatorSettings,
  hertz: number,
): OscillatorSettings {
  const upper: number = clamp(hertz, settings.range.lower, audibleLimits.upper);

  return withRange(settings, {...settings.range, upper});
}

export function withAmplitude(
  settings: OscillatorSettings,
  amplitude: number,
): OscillatorSettings {
  return {
    ...settings,
    amplitude: clamp(amplitude, unitLimits.lower, unitLimits.upper),
  };
}

export function withPhase(
  settings: OscillatorSettings,
  cycles: number,
): OscillatorSettings {
  return {
    ...settings,
    phase: clamp(cycles, unitLimits.lower, unitLimits.upper),
  };
}

export function withDuty(
  settings: OscillatorSettings,
  duty: number,
): OscillatorSettings {
  return {...settings, duty: clamp(duty, unitLimits.lower, unitLimits.upper)};
}

export function withSeed(
  settings: OscillatorSettings,
  seed: number,
): OscillatorSettings {
  return {
    ...settings,
    seed: clamp(Math.round(seed), seedLimits.lower, seedLimits.upper),
  };
}

export function toOscillator(settings: OscillatorSettings): Oscillator {
  return {
    wave: settings.wave,
    cycles: constantFrequency(settings.frequency),
    phase: settings.phase,
    duty: settings.duty,
    seed: settings.seed,
    amplitude: settings.amplitude,
  };
}
