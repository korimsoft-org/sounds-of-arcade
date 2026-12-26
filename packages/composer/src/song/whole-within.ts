import {type Interval, clamp} from 'korimsoft-korimath';

export function wholeWithin(value: number, limits: Interval): number {
  return clamp(Math.round(value), limits.lower, limits.upper);
}
