import {type Interval, clamp} from 'korimsoft-korimath';

// The ranges the mixer's fields set: a row's level and the master level, and a row's delay.
export const levelLimits: Interval = {lower: 0, upper: 1};

export const delayLimits: Interval = {lower: 0, upper: 5};

export const fieldStep: number = 0.01;

export function levelWithinLimits(level: number): number {
  return clamp(level, levelLimits.lower, levelLimits.upper);
}

export function delayWithinLimits(seconds: number): number {
  return clamp(seconds, delayLimits.lower, delayLimits.upper);
}
