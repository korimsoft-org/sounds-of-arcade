import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {triangleWave} from './triangle-wave.ts';

describe('triangleWave', () => {
  it('rises from -1 at the start of the cycle through 0 at a quarter to 1 halfway', () => {
    assert.deepEqual(
      [triangleWave(0), triangleWave(0.25), triangleWave(0.5)],
      [-1, 0, 1],
    );
  });

  it('falls back through 0 at three quarters', () => {
    assert.equal(triangleWave(0.75), 0);
  });

  it('repeats every whole cycle', () => {
    assert.deepEqual([triangleWave(1), triangleWave(2.5)], [-1, 1]);
  });
});
