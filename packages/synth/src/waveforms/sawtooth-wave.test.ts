import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {sawtoothWave} from './sawtooth-wave.ts';

describe('sawtoothWave', () => {
  it('rises evenly from -1 at the start of the cycle through 0 halfway to 0.5 at three quarters', () => {
    assert.deepEqual(
      [sawtoothWave(0), sawtoothWave(0.5), sawtoothWave(0.75)],
      [-1, 0, 0.5],
    );
  });

  it('drops back to -1 at the start of the next cycle', () => {
    assert.deepEqual([sawtoothWave(1), sawtoothWave(2.75)], [-1, 0.5]);
  });
});
