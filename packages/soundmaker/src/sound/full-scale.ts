export const fullScale: number = 1;

export function isBeyondFullScale(sample: number): boolean {
  return Math.abs(sample) > fullScale;
}
