import {describe, expect, it} from '@jest/globals';
import {
  type FrequencyRange,
  FrequencyScale,
  frequencyAtSliderPosition,
  sliderPositionOfFrequency,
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

describe('frequencyAtSliderPosition', () => {
  it('gives the lower bound at the start and the upper bound at the end', () => {
    expect([
      frequencyAtSliderPosition(0, linear),
      frequencyAtSliderPosition(1, linear),
    ]).toStrictEqual([100, 1100]);
  });

  it('gives the middle of the range halfway along a linear slider', () => {
    expect(frequencyAtSliderPosition(0.5, linear)).toBe(600);
  });

  it('gives a decade per third of a logarithmic slider from 20 Hz to 20 kHz', () => {
    expect(frequencyAtSliderPosition(1 / 3, logarithmic)).toBeCloseTo(200);
  });

  it('gives the bound when both bounds are the same', () => {
    expect(frequencyAtSliderPosition(0.7, {...linear, upper: 100})).toBe(100);
  });
});

describe('sliderPositionOfFrequency', () => {
  it('puts the middle of a linear range halfway', () => {
    expect(sliderPositionOfFrequency(600, linear)).toBe(0.5);
  });

  it('puts 2 kHz two thirds along a logarithmic slider from 20 Hz to 20 kHz', () => {
    expect(sliderPositionOfFrequency(2000, logarithmic)).toBeCloseTo(2 / 3);
  });

  it('puts the frequency at the start when both bounds are the same', () => {
    expect(
      sliderPositionOfFrequency(100, {...logarithmic, lower: 100, upper: 100}),
    ).toBe(0);
  });
});
