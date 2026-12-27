import {type Interval, clamp} from 'korimsoft-korimath';

export const levelLimits: Interval = {lower: 0, upper: 1};

export const delayLimits: Interval = {lower: 0, upper: 5};

export const fieldStep: number = 0.01;

export function levelWithinLimits(level: number): number {
  return clamp(level, levelLimits);
}

export function delayWithinLimits(seconds: number): number {
  return clamp(seconds, delayLimits);
}
