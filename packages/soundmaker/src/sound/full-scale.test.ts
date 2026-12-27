import {describe, expect, it} from '@jest/globals';
import {isBeyondFullScale} from './full-scale.ts';

describe('isBeyondFullScale', () => {
  it.each([
    {sample: 1, expected: false},
    {sample: -1, expected: false},
    {sample: 1.01, expected: true},
    {sample: -1.01, expected: true},
  ])('is $expected for a sample of $sample', ({sample, expected}) => {
    expect(isBeyondFullScale(sample)).toBe(expected);
  });
});
