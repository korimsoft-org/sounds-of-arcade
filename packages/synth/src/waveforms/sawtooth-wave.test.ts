import {describe, expect, it} from '@jest/globals';
import {sawtoothWave} from './sawtooth-wave.ts';

describe('sawtoothWave', () => {
  it('rises evenly from -1 at the start of the cycle through 0 halfway to 0.5 at three quarters', () => {
    expect([
      sawtoothWave(0),
      sawtoothWave(0.5),
      sawtoothWave(0.75),
    ]).toStrictEqual([-1, 0, 0.5]);
  });

  it('drops back to -1 at the start of the next cycle', () => {
    expect([sawtoothWave(1), sawtoothWave(2.75)]).toStrictEqual([-1, 0.5]);
  });
});
