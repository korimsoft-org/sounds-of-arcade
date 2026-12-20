import {type Interval, clamp, linearInterpolation} from 'korimsoft-korimath';
import type {Signal} from '../signals/signal.ts';

// How a stage bends: 0 changes at an even pace, 1 changes fast at first and
// slowly towards its end, -1 slowly at first and fast towards its end. Values
// in between bend less; every stage still reaches its target at its end.
export const bendLimits: Interval = {lower: -1, upper: 1};

export type Stage = {
  seconds: number;
  bend: number;
};

export type Adsr = {
  attack: Stage;
  decay: Stage;
  sustain: number;
  release: Stage;
  gate: number;
};

// How sharply a stage of bend 1 bends: by its halfway point it has covered
// about 92 % of its way.
const fullBendSteepness: number = 5;

function bentProgress(bend: number, progress: number): number {
  const steepness: number =
    fullBendSteepness * clamp(bend, bendLimits.lower, bendLimits.upper);
  if (steepness === 0) {
    return progress;
  }
  return Math.expm1(-steepness * progress) / Math.expm1(-steepness);
}

function stageLevel(stage: Stage, levels: Interval, seconds: number): number {
  const progress: number =
    stage.seconds === 0 ? 1 : clamp(seconds / stage.seconds, 0, 1);
  return linearInterpolation(levels, bentProgress(stage.bend, progress));
}

function heldLevel(config: Adsr, seconds: number): number {
  if (seconds < config.attack.seconds) {
    return stageLevel(config.attack, {lower: 0, upper: 1}, seconds);
  }
  return stageLevel(
    config.decay,
    {lower: 1, upper: config.sustain},
    seconds - config.attack.seconds,
  );
}

export function adsrEnvelope(config: Adsr): Signal {
  const releaseLevels: Interval = {
    lower: heldLevel(config, config.gate),
    upper: 0,
  };

  return (seconds: number): number =>
    seconds < config.gate
      ? heldLevel(config, seconds)
      : stageLevel(config.release, releaseLevels, seconds - config.gate);
}

export function adsrSeconds(config: Adsr): number {
  return config.gate + config.release.seconds;
}
