import {describe, expect, it} from '@jest/globals';
import {attack, exponentialDecay, powerDecay, swell} from './envelope.ts';

describe('attack', () => {
  it('rises from 0 to 1 over the attack samples and stays at 1', () => {
    expect([0, 5, 10, 20].map(sample => attack(sample, 10))).toStrictEqual([
      0, 0.5, 1, 1,
    ]);
  });
});

describe('powerDecay', () => {
  it('falls from 1 at the start to 0 at the end', () => {
    expect(powerDecay(0, 2)).toBe(1);
    expect(powerDecay(1, 2)).toBe(0);
  });

  it('halfway, falls to 0.25 with power 2 and stays at 0.5 with power 1', () => {
    expect(powerDecay(0.5, 2)).toBe(0.25);
    expect(powerDecay(0.5, 1)).toBe(0.5);
  });
});

describe('exponentialDecay', () => {
  it('is 1 at the start and 1/e after the decay seconds', () => {
    expect(exponentialDecay(0, 0.05)).toBe(1);
    expect(exponentialDecay(0.05, 0.05)).toBe(Math.exp(-1));
  });
});

describe('swell', () => {
  it('rises from 0 to 1 halfway and falls back to 0 at the end', () => {
    expect(swell(0)).toBe(0);
    expect(swell(0.5)).toBe(1);
    expect(swell(1)).toBeCloseTo(0, 15);
  });
});
