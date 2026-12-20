import {type Interval, clamp, linearInterpolation} from 'korimsoft-korimath';
import {bentProgress} from '../curves/bend.ts';
import type {Signal} from '../signals/signal.ts';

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
