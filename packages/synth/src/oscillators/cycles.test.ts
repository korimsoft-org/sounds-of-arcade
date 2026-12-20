import {describe, expect, it} from '@jest/globals';
import {
  type Cycles,
  type FrequencySlide,
  constantFrequency,
  frequencySlide,
} from './cycles.ts';

describe('constantFrequency', () => {
  it('counts 0 cycles at the start and 440 after one second at 440 Hz', () => {
    const cycles: Cycles = constantFrequency(440);

    expect([cycles(0), cycles(1)]).toStrictEqual([0, 440]);
  });

  it('counts 110 cycles a quarter of a second in at 440 Hz', () => {
    expect(constantFrequency(440)(0.25)).toBe(110);
  });
});

// The frequency at a moment: how fast the cycles count up around it.
function frequencyAt(cycles: Cycles, seconds: number): number {
  const nearby: number = 1e-6;
  return (cycles(seconds + nearby) - cycles(seconds - nearby)) / (2 * nearby);
}

describe('frequencySlide', () => {
  const evenSlide: FrequencySlide = {from: 100, to: 300, seconds: 1, bend: 0};

  it.each([
    {seconds: 0, cycles: 0},
    {seconds: 0.5, cycles: 75},
    {seconds: 1, cycles: 200},
    {seconds: 2, cycles: 500},
  ])(
    'counts $cycles cycles at $seconds s, sliding evenly from 100 Hz to 300 Hz over 1 s and staying at 300 Hz',
    ({seconds, cycles}: {seconds: number; cycles: number}) => {
      expect(frequencySlide(evenSlide)(seconds)).toBeCloseTo(cycles, 9);
    },
  );

  it.each([
    {bend: 1, seconds: 0.5, hertz: 284.8},
    {bend: -1, seconds: 0.5, hertz: 115.2},
    {bend: 1, seconds: 1.5, hertz: 300},
    {bend: -1, seconds: 1.5, hertz: 300},
  ])(
    'is at $hertz Hz at $seconds s, sliding from 100 Hz to 300 Hz over 1 s with a bend of $bend',
    ({
      bend,
      seconds,
      hertz,
    }: {
      bend: number;
      seconds: number;
      hertz: number;
    }) => {
      const cycles: Cycles = frequencySlide({...evenSlide, bend});

      expect(frequencyAt(cycles, seconds)).toBeCloseTo(hertz, 1);
    },
  );

  it('is at 63 Hz halfway through a fall from 160 Hz to 55 Hz over 0.1 s with a bend of 1', () => {
    const falling: Cycles = frequencySlide({
      from: 160,
      to: 55,
      seconds: 0.1,
      bend: 1,
    });

    expect(frequencyAt(falling, 0.05)).toBeCloseTo(63, 0);
  });

  it('stays at 300 Hz from the start with a slide of 0 s', () => {
    expect(frequencySlide({...evenSlide, seconds: 0})(2)).toBe(600);
  });
});
