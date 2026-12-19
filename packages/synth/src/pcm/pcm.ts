import {clamp} from 'korimsoft-korimath';

const FULL_SCALE = 32767;

type Rounding = (value: number) => number;

export function toPcm16(
  samples: ArrayLike<number>,
  rounding: Rounding,
): Int16Array {
  return Int16Array.from(samples, sample =>
    rounding(clamp(sample, -1, 1) * FULL_SCALE),
  );
}

export function fromPcm16(pcm: Int16Array): Float32Array<ArrayBuffer> {
  return Float32Array.from(
    pcm,
    (sample: number): number => sample / FULL_SCALE,
  );
}

export function normalizeToPeak(
  samples: readonly number[],
  peak: number,
): Int16Array {
  const loudest: number = samples.reduce(
    (louder: number, sample: number): number =>
      Math.max(louder, Math.abs(sample)),
    0,
  );
  const gain: number = peak / loudest;
  return Int16Array.from(samples, sample => Math.trunc(sample * gain));
}
