import {clamp} from 'korimsoft-korimath';
import {fullScale, isBeyondFullScale} from '../sound/full-scale.ts';

// The band shows the samples as they are heard: the 16-bit conversion cuts a sample beyond -1 to 1 to full scale.
export type Slice = {
  lowest: number;
  highest: number;
  isClipped: boolean;
};

// A sound with fewer samples than maxSliceCount gets one slice per sample, so no slice is empty.
export function toBand(
  samples: ArrayLike<number>,
  maxSliceCount: number,
): Slice[] {
  const sliceCount: number = Math.min(maxSliceCount, samples.length);

  return Array.from(
    {length: sliceCount},
    (_: unknown, index: number): Slice => {
      const start: number = Math.floor((index * samples.length) / sliceCount);
      const end: number = Math.floor(
        ((index + 1) * samples.length) / sliceCount,
      );
      let lowest: number = Infinity;
      let highest: number = -Infinity;

      for (let sampleIndex: number = start; sampleIndex < end; sampleIndex++) {
        lowest = Math.min(lowest, samples[sampleIndex]);
        highest = Math.max(highest, samples[sampleIndex]);
      }
      return {
        lowest: clamp(lowest, -fullScale, fullScale),
        highest: clamp(highest, -fullScale, fullScale),
        isClipped: isBeyondFullScale(lowest) || isBeyondFullScale(highest),
      };
    },
  );
}
