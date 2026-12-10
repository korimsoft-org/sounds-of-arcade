import {describe, expect, it} from '@jest/globals';
import {squareWave} from './square-wave.ts';

describe('squareWave', () => {
  it('is high for the duty share of each cycle and low after it', () => {
    expect([squareWave(0.1, 0.25), squareWave(0.3, 0.25)]).toStrictEqual([
      1, -1,
    ]);
  });

  it('repeats every whole cycle', () => {
    expect([squareWave(2.1, 0.25), squareWave(2.3, 0.25)]).toStrictEqual([
      1, -1,
    ]);
  });
});
