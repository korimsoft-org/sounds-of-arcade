import {describe, expect, it} from '@jest/globals';
import {
  inverseLinearInterpolation,
  inverseLogarithmicInterpolation,
  linearInterpolation,
  logarithmicInterpolation,
} from './interpolation.ts';
import type {Interval} from './interval.ts';

const hundredToElevenHundred: Interval = {lower: 100, upper: 1100};
const twentyToTwentyThousand: Interval = {lower: 20, upper: 20000};
const empty: Interval = {lower: 100, upper: 100};

describe('linearInterpolation', () => {
  it.each([
    [0, 100],
    [0.5, 600],
    [1, 1100],
  ])(
    'gives %d of the way from 100 to 1100 as %d',
    (fraction: number, value: number) => {
      expect(linearInterpolation(hundredToElevenHundred, fraction)).toBe(value);
    },
  );
});

describe('inverseLinearInterpolation', () => {
  it('puts 600 halfway from 100 to 1100', () => {
    expect(inverseLinearInterpolation(hundredToElevenHundred, 600)).toBe(0.5);
  });

  it('puts any value at the start of an interval whose ends are the same', () => {
    expect(inverseLinearInterpolation(empty, 100)).toBe(0);
  });
});

describe('logarithmicInterpolation', () => {
  it.each([
    [0, 20],
    [1 / 3, 200],
    [2 / 3, 2000],
    [1, 20000],
  ])(
    'gives %d of the way from 20 to 20000, a decade per third, as %d',
    (fraction: number, value: number) => {
      expect(
        logarithmicInterpolation(twentyToTwentyThousand, fraction),
      ).toBeCloseTo(value);
    },
  );
});

describe('inverseLogarithmicInterpolation', () => {
  it('puts 2000 two thirds of the way from 20 to 20000', () => {
    expect(
      inverseLogarithmicInterpolation(twentyToTwentyThousand, 2000),
    ).toBeCloseTo(2 / 3);
  });

  it('puts any value at the start of an interval whose ends are the same', () => {
    expect(inverseLogarithmicInterpolation(empty, 100)).toBe(0);
  });
});
