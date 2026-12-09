import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {sineWave} from './sine-wave.ts';

describe('sineWave', () => {
  it('starts at 0, peaks at 1 a quarter into the cycle and dips to -1 at three quarters', () => {
    assert.equal(sineWave(0), 0);
    assert.equal(sineWave(0.25), 1);
    assert.equal(sineWave(0.75), -1);
  });

  it('repeats every whole cycle', () => {
    assert.ok(Math.abs(sineWave(2.25) - sineWave(0.25)) < 1e-12);
  });
});
