import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import type {Signal} from '../signals/signal.ts';
import {type Cycles, constantFrequency} from './cycles.ts';
import {type Oscillator, Wave, oscillator} from './oscillator.ts';

const oneHertz: Oscillator = {
  wave: Wave.Sine,
  cycles: constantFrequency(1),
  phase: 0,
  duty: 0.5,
  amplitude: 1,
};

describe('oscillator', () => {
  it('gives 0.5 at t = 0 for a 1 Hz sine with phase 0.25 and amplitude 0.5', () => {
    const signal: Signal = oscillator({
      ...oneHertz,
      phase: 0.25,
      amplitude: 0.5,
    });

    assert.equal(signal(0), 0.5);
  });

  it('plays the picked wave: a 1 Hz triangle peaks at 1 halfway through the cycle', () => {
    const signal: Signal = oscillator({...oneHertz, wave: Wave.Triangle});

    assert.equal(signal(0.5), 1);
  });

  it('plays the picked wave: a 1 Hz sawtooth rises from -1 to 0 halfway through the cycle', () => {
    const signal: Signal = oscillator({...oneHertz, wave: Wave.Sawtooth});

    assert.deepEqual([signal(0), signal(0.5)], [-1, 0]);
  });

  it('keeps a 1 Hz square with duty 0.25 high until 0.25 s and low after it', () => {
    const signal: Signal = oscillator({
      ...oneHertz,
      wave: Wave.Square,
      duty: 0.25,
    });

    assert.deepEqual([signal(0.1), signal(0.3)], [1, -1]);
  });

  it('shifts every wave by the phase: a sawtooth with phase 0.5 starts at 0', () => {
    const signal: Signal = oscillator({
      ...oneHertz,
      wave: Wave.Sawtooth,
      phase: 0.5,
    });

    assert.equal(signal(0), 0);
  });

  it('wraps negative cycles into the cycle: -0.25 cycles of a sawtooth give 0.5, as 0.75 cycles do', () => {
    const backwards: Cycles = (seconds: number): number => -seconds;
    const signal: Signal = oscillator({
      ...oneHertz,
      wave: Wave.Sawtooth,
      cycles: backwards,
    });

    assert.equal(signal(0.25), 0.5);
  });

  it('wraps negative cycles for the square too: -0.9 cycles with duty 0.25 are high, as 0.1 cycles are', () => {
    const backwards: Cycles = (seconds: number): number => -seconds;
    const signal: Signal = oscillator({
      ...oneHertz,
      wave: Wave.Square,
      cycles: backwards,
      duty: 0.25,
    });

    assert.equal(signal(0.9), 1);
  });
});
