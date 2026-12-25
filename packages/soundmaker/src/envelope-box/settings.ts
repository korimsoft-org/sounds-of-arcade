import {type Interval, clamp} from 'korimsoft-korimath';
import {type Adsr, bendLimits} from 'sounds-of-arcade-synth';

export const EnvelopeStage = {
  Attack: 'attack',
  Decay: 'decay',
  Release: 'release',
} as const;

export type EnvelopeStage = (typeof EnvelopeStage)[keyof typeof EnvelopeStage];

// The gate is the length of the oscillator's tone, which a row has without an envelope too.
export type EnvelopeSettings = Omit<Adsr, 'gate'>;

export const secondsLimits: Interval = {lower: 0, upper: 5};

export const sustainLimits: Interval = {lower: 0, upper: 1};

export const initialSettings: EnvelopeSettings = {
  attack: {seconds: 0.01, bend: 0},
  decay: {seconds: 0.1, bend: 1},
  sustain: 0.6,
  release: {seconds: 0.3, bend: 1},
};

function clampedTo(limits: Interval, value: number): number {
  return clamp(value, limits.lower, limits.upper);
}

export function withStageSeconds(
  settings: EnvelopeSettings,
  stage: EnvelopeStage,
  seconds: number,
): EnvelopeSettings {
  return {
    ...settings,
    [stage]: {...settings[stage], seconds: clampedTo(secondsLimits, seconds)},
  };
}

export function withStageBend(
  settings: EnvelopeSettings,
  stage: EnvelopeStage,
  bend: number,
): EnvelopeSettings {
  return {
    ...settings,
    [stage]: {...settings[stage], bend: clampedTo(bendLimits, bend)},
  };
}

export function withSustain(
  settings: EnvelopeSettings,
  level: number,
): EnvelopeSettings {
  return {...settings, sustain: clampedTo(sustainLimits, level)};
}

export function envelopeWithinLimits(
  settings: EnvelopeSettings,
): EnvelopeSettings {
  return Object.values(EnvelopeStage).reduce(
    (limited: EnvelopeSettings, stage: EnvelopeStage): EnvelopeSettings =>
      withStageBend(
        withStageSeconds(limited, stage, settings[stage].seconds),
        stage,
        settings[stage].bend,
      ),
    withSustain(settings, settings.sustain),
  );
}
