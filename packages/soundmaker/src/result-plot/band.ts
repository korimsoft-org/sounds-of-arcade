export type Slice = {
  lowest: number;
  highest: number;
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
      const slice: Slice = {lowest: Infinity, highest: -Infinity};

      for (let sample = start; sample < end; sample++) {
        slice.lowest = Math.min(slice.lowest, samples[sample]!);
        slice.highest = Math.max(slice.highest, samples[sample]!);
      }
      return slice;
    },
  );
}
