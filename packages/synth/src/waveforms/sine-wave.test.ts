import {describe, expect, it} from '@jest/globals';
import {sineWave} from './sine-wave.ts';

describe('sineWave', () => {
  it('starts at 0, peaks at 1 a quarter into the cycle and dips to -1 at three quarters', () => {
    expect(sineWave(0)).toBe(0);
    expect(sineWave(0.25)).toBe(1);
    expect(sineWave(0.75)).toBe(-1);
  });

  it('repeats every whole cycle', () => {
    expect(sineWave(2.25)).toBeCloseTo(sineWave(0.25), 12);
  });
});
