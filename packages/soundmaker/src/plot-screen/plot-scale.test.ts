import {describe, expect, it} from '@jest/globals';
import {plotViewBox, toPlotX, toPlotY} from './plot-scale.ts';

describe('plotViewBox', () => {
  it('is a plot 100 wide and 80 high', () => {
    expect(plotViewBox).toBe('0 0 100 80');
  });
});

describe('toPlotY', () => {
  it.each([
    {sample: 0, y: 40},
    {sample: 1, y: 10},
    {sample: -1, y: 70},
    {sample: 0.5, y: 25},
  ])(
    'puts sample $sample at y $y: 0 on the centre line, 1 three of the 8 grid rows above it',
    ({sample, y}: {sample: number; y: number}) => {
      expect(toPlotY(sample)).toBe(y);
    },
  );

  it('rounds to two decimals: a sample of 0.0001 is at y 40, not 39.997', () => {
    expect(toPlotY(0.0001)).toBe(40);
  });
});

describe('toPlotX', () => {
  it('puts position 1 of 3 steps a third of the way across, rounded to two decimals: x 33.33', () => {
    expect(toPlotX(1, 3)).toBe(33.33);
  });
});
