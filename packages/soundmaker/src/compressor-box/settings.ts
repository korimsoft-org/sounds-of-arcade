import {type Interval, clamp} from 'korimsoft-korimath';
import type {Compressor} from 'sounds-of-arcade-synth';
import {levelLimits} from '../mixer/settings.ts';

export const CompressorField = {
  Threshold: 'threshold',
  Ratio: 'ratio',
  Attack: 'attack',
  Release: 'release',
  MakeupGain: 'makeupGain',
} as const;

export type CompressorField =
  (typeof CompressorField)[keyof typeof CompressorField];

export type CompressorSettings = Compressor & {
  active: boolean;
};

const secondsLimits: Interval = {lower: 0, upper: 1};

export const compressorLimits: Record<CompressorField, Interval> = {
  threshold: levelLimits,
  ratio: {lower: 1, upper: 20},
  attack: secondsLimits,
  release: secondsLimits,
  makeupGain: {lower: 0, upper: 10},
};

export const initialCompressor: CompressorSettings = {
  active: false,
  threshold: 0.5,
  ratio: 4,
  attack: 0.005,
  release: 0.1,
  makeupGain: 1,
};

export function withCompressorValue(
  settings: CompressorSettings,
  field: CompressorField,
  value: number,
): CompressorSettings {
  const limits: Interval = compressorLimits[field];
  return {...settings, [field]: clamp(value, limits.lower, limits.upper)};
}

export function compressorWithinLimits(
  settings: CompressorSettings,
): CompressorSettings {
  return Object.values(CompressorField).reduce(
    (limited: CompressorSettings, field: CompressorField): CompressorSettings =>
      withCompressorValue(limited, field, settings[field]),
    settings,
  );
}

export function toCompressor(
  settings: CompressorSettings,
): Compressor | undefined {
  if (!settings.active) {
    return undefined;
  }

  return {
    threshold: settings.threshold,
    ratio: settings.ratio,
    attack: settings.attack,
    release: settings.release,
    makeupGain: settings.makeupGain,
  };
}
