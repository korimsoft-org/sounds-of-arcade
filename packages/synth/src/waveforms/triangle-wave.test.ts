import {describe, expect, it} from '@jest/globals';
import {triangleWave} from './triangle-wave.ts';

describe('triangleWave', () => {
  it('rises from -1 at the start of the cycle through 0 at a quarter to 1 halfway', () => {
    expect([
      triangleWave(0),
      triangleWave(0.25),
      triangleWave(0.5),
    ]).toStrictEqual([-1, 0, 1]);
  });

  it('falls back through 0 at three quarters', () => {
    expect(triangleWave(0.75)).toBe(0);
  });

  it('repeats every whole cycle', () => {
    expect([triangleWave(1), triangleWave(2.5)]).toStrictEqual([-1, 1]);
  });
});
