import type {Interval} from './interval.ts';

function isEmpty(interval: Interval): boolean {
  return interval.lower === interval.upper;
}

export function linearInterpolation(
  interval: Interval,
  fraction: number,
): number {
  return interval.lower + fraction * (interval.upper - interval.lower);
}

export function inverseLinearInterpolation(
  interval: Interval,
  value: number,
): number {
  if (isEmpty(interval)) {
    return 0;
  }

  return (value - interval.lower) / (interval.upper - interval.lower);
}

export function logarithmicInterpolation(
  interval: Interval,
  fraction: number,
): number {
  return interval.lower * (interval.upper / interval.lower) ** fraction;
}

export function inverseLogarithmicInterpolation(
  interval: Interval,
  value: number,
): number {
  if (isEmpty(interval)) {
    return 0;
  }

  return (
    Math.log(value / interval.lower) / Math.log(interval.upper / interval.lower)
  );
}
