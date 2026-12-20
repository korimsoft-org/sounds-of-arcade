import {type Interval, clamp} from 'korimsoft-korimath';

// How a change over time bends: 0 goes at an even pace, 1 fast at first and
// slowly towards its end, -1 slowly at first and fast towards its end. Values
// in between bend less, and every bend still ends at its target.
export const bendLimits: Interval = {lower: -1, upper: 1};

// How sharply a bend of 1 bends: by its halfway point it has covered about
// 92 % of its way.
const fullBendSteepness: number = 5;

function steepness(bend: number): number {
  return fullBendSteepness * clamp(bend, bendLimits.lower, bendLimits.upper);
}

// The share of the way covered at a progress from 0 to 1.
export function bentProgress(bend: number, progress: number): number {
  const k: number = steepness(bend);
  if (k === 0) {
    return progress;
  }
  return Math.expm1(-k * progress) / Math.expm1(-k);
}

// The area under bentProgress from 0 up to the progress: what a frequency
// sliding along the bend adds up to, as cycles, over that part of the slide.
export function bentProgressArea(bend: number, progress: number): number {
  const k: number = steepness(bend);
  if (k === 0) {
    return (progress * progress) / 2;
  }
  return (-Math.expm1(-k * progress) / k - progress) / Math.expm1(-k);
}
