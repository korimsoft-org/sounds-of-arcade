import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {type Cycles, constantFrequency} from './cycles.ts';

describe('constantFrequency', () => {
  it('counts 0 cycles at the start and 440 after one second at 440 Hz', () => {
    const cycles: Cycles = constantFrequency(440);

    assert.deepEqual([cycles(0), cycles(1)], [0, 440]);
  });

  it('counts 110 cycles a quarter of a second in at 440 Hz', () => {
    assert.equal(constantFrequency(440)(0.25), 110);
  });
});
