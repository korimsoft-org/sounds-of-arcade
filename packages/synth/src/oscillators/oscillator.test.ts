import {describe, expect, it} from '@jest/globals';
import {noiseLevel} from '../noise/noise-level.ts';
import type {Signal} from '../signals/signal.ts';
import {type Cycles, constantFrequency} from './cycles.ts';
import {type Oscillator, Wave, oscillator} from './oscillator.ts';

const oneHertz: Oscillator = {
  wave: Wave.Sine,
  cycles: constantFrequency(1),
  phase: 0,
  duty: 0.5,
  seed: 1,
  amplitude: 1,
};

describe('oscillator', () => {
  it('gives 0.5 at t = 0 for a 1 Hz sine with phase 0.25 and amplitude 0.5', () => {
    const signal: Signal = oscillator({
      ...oneHertz,
      phase: 0.25,
      amplitude: 0.5,
    });

    expect(signal(0)).toBe(0.5);
  });

  it('plays the picked wave: a 1 Hz triangle peaks at 1 halfway through the cycle', () => {
    const signal: Signal = oscillator({...oneHertz, wave: Wave.Triangle});

    expect(signal(0.5)).toBe(1);
  });

  it('plays the picked wave: a 1 Hz sawtooth rises from -1 to 0 halfway through the cycle', () => {
    const signal: Signal = oscillator({...oneHertz, wave: Wave.Sawtooth});

    expect([signal(0), signal(0.5)]).toStrictEqual([-1, 0]);
  });

  it('keeps a 1 Hz square with duty 0.25 high until 0.25 s and low after it', () => {
    const signal: Signal = oscillator({
      ...oneHertz,
      wave: Wave.Square,
      duty: 0.25,
    });

    expect([signal(0.1), signal(0.3)]).toStrictEqual([1, -1]);
  });

  it('shifts every wave by the phase: a sawtooth with phase 0.5 starts at 0', () => {
    const signal: Signal = oscillator({
      ...oneHertz,
      wave: Wave.Sawtooth,
      phase: 0.5,
    });

    expect(signal(0)).toBe(0);
  });

  it('wraps negative cycles into the cycle: -0.25 cycles of a sawtooth give 0.5, as 0.75 cycles do', () => {
    const backwards: Cycles = (seconds: number): number => -seconds;
    const signal: Signal = oscillator({
      ...oneHertz,
      wave: Wave.Sawtooth,
      cycles: backwards,
    });

    expect(signal(0.25)).toBe(0.5);
  });

  it('wraps negative cycles for the square too: -0.9 cycles with duty 0.25 are high, as 0.1 cycles are', () => {
    const backwards: Cycles = (seconds: number): number => -seconds;
    const signal: Signal = oscillator({
      ...oneHertz,
      wave: Wave.Square,
      cycles: backwards,
      duty: 0.25,
    });

    expect(signal(0.9)).toBe(1);
  });

  it('holds one noise level for each cycle: a 2 Hz noise at amplitude 0.5 and seed 3 gives the levels of steps 0 and 1, each for half a second', () => {
    const signal: Signal = oscillator({
      ...oneHertz,
      wave: Wave.Noise,
      cycles: constantFrequency(2),
      seed: 3,
      amplitude: 0.5,
    });

    expect([signal(0), signal(0.4), signal(0.5), signal(0.9)]).toStrictEqual([
      0.5 * noiseLevel(3, 0),
      0.5 * noiseLevel(3, 0),
      0.5 * noiseLevel(3, 1),
      0.5 * noiseLevel(3, 1),
    ]);
  });

  it('ignores the phase for the noise: phase 0.5 gives the same level at 0.1 s as phase 0', () => {
    const noise: Oscillator = {...oneHertz, wave: Wave.Noise};

    expect(oscillator({...noise, phase: 0.5})(0.1)).toBe(
      oscillator(noise)(0.1),
    );
  });

  it('gives other noise for another seed', () => {
    const noise: Oscillator = {...oneHertz, wave: Wave.Noise};
    const times: number[] = [0, 1, 2, 3];

    expect(times.map(oscillator({...noise, seed: 1}))).not.toStrictEqual(
      times.map(oscillator({...noise, seed: 2})),
    );
  });
});
