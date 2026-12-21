import {describe, expect, it} from '@jest/globals';
import {delayWithinLimits, levelWithinLimits} from './settings.ts';

describe('levelWithinLimits', () => {
  it.each([
    {level: -0.5, pulled: 0},
    {level: 0.3, pulled: 0.3},
    {level: 1.5, pulled: 1},
  ])('pulls the level $level to $pulled', ({level, pulled}) => {
    expect(levelWithinLimits(level)).toBe(pulled);
  });
});

describe('delayWithinLimits', () => {
  it.each([
    {seconds: -1, pulled: 0},
    {seconds: 2.5, pulled: 2.5},
    {seconds: 8, pulled: 5},
  ])('pulls the delay $seconds s to $pulled s', ({seconds, pulled}) => {
    expect(delayWithinLimits(seconds)).toBe(pulled);
  });
});
