import {describe, expect, it} from '@jest/globals';
import {
  type FrequencyRange,
  FrequencyScale,
  frequencyAt,
  positionOf,
} from './frequency-scale.ts';

const linear: FrequencyRange = {
  lower: 100,
  upper: 1100,
  scale: FrequencyScale.Linear,
};

const logarithmic: FrequencyRange = {
  lower: 20,
  upper: 20000,
  scale: FrequencyScale.Logarithmic,
};

describe('frequencyAt', () => {
  it('gives the lower bound at the start and the upper bound at the end', () => {
    expect([frequencyAt(0, linear), frequencyAt(1, linear)]).toStrictEqual([
      100, 1100,
    ]);
  });

  it('gives the middle of the range halfway along a linear slider', () => {
    expect(frequencyAt(0.5, linear)).toBe(600);
  });

  it('gives a decade per third of a logarithmic slider from 20 Hz to 20 kHz', () => {
    expect(frequencyAt(1 / 3, logarithmic)).toBeCloseTo(200);
  });

  it('gives the bound when both bounds are the same', () => {
    expect(frequencyAt(0.7, {...linear, upper: 100})).toBe(100);
  });
});

describe('positionOf', () => {
  it('puts the middle of a linear range halfway', () => {
    expect(positionOf(600, linear)).toBe(0.5);
  });

  it('puts 2 kHz two thirds along a logarithmic slider from 20 Hz to 20 kHz', () => {
    expect(positionOf(2000, logarithmic)).toBeCloseTo(2 / 3);
  });

  it('puts the frequency at the start when both bounds are the same', () => {
    expect(positionOf(100, {...logarithmic, lower: 100, upper: 100})).toBe(0);
  });
});
