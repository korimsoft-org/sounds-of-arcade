import {velocityLimits} from './dynamic.ts';

// Squared, as SoundFont players do it, so an exported song keeps its balance there.
export function velocityGain(velocity: number): number {
  return (velocity / velocityLimits.upper) ** 2;
}
