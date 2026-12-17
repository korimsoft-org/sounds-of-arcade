export type Slice = {
  lowest: number;
  highest: number;
};

export function toBand(
  samples: ArrayLike<number>,
  sliceCount: number,
): Slice[] {
  const count: number = Math.min(sliceCount, samples.length);

  return Array.from({length: count}, (_: unknown, index: number): Slice => {
    const start: number = Math.floor((index * samples.length) / count);
    const end: number = Math.floor(((index + 1) * samples.length) / count);
    const slice: Slice = {lowest: Infinity, highest: -Infinity};

    for (let sample = start; sample < end; sample++) {
      slice.lowest = Math.min(slice.lowest, samples[sample]!);
      slice.highest = Math.max(slice.highest, samples[sample]!);
    }
    return slice;
  });
}
