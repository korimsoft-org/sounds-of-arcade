import {describe, expect, it} from '@jest/globals';
import {delayWithinLimits, levelWithinLimits} from './settings.ts';

describe('levelWithinLimits', () => {
  it.each([
    {level: -0.5, limitedLevel: 0},
    {level: 0.3, limitedLevel: 0.3},
    {level: 1.5, limitedLevel: 1},
  ])('pulls the level $level to $limitedLevel', ({level, limitedLevel}) => {
    expect(levelWithinLimits(level)).toBe(limitedLevel);
  });
});

describe('delayWithinLimits', () => {
  it.each([
    {seconds: -1, limitedDelay: 0},
    {seconds: 2.5, limitedDelay: 2.5},
    {seconds: 8, limitedDelay: 5},
  ])(
    'pulls the delay $seconds s to $limitedDelay s',
    ({seconds, limitedDelay}) => {
      expect(delayWithinLimits(seconds)).toBe(limitedDelay);
    },
  );
});
