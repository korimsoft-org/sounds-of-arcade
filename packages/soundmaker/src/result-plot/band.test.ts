import {describe, expect, it} from '@jest/globals';
import {type Slice, toBand} from './band.ts';

describe('toBand', () => {
  it('gives the lowest and the highest sample of each slice: 6 samples in 3 slices of 2', () => {
    const band: Slice[] = toBand([0, 0.5, -0.2, 1, -1, 0.3], 3);

    expect(band).toStrictEqual([
      {lowest: 0, highest: 0.5},
      {lowest: -0.2, highest: 1},
      {lowest: -1, highest: 0.3},
    ]);
  });

  it('spreads samples that do not divide evenly: 5 samples in 2 slices of 2 and 3', () => {
    const band: Slice[] = toBand([0.1, 0.2, -0.3, 0.4, -0.5], 2);

    expect(band).toStrictEqual([
      {lowest: 0.1, highest: 0.2},
      {lowest: -0.5, highest: 0.4},
    ]);
  });

  it('makes one slice per sample when there are fewer samples than slices: 2 samples for 4 slices', () => {
    const band: Slice[] = toBand([0.5, -0.5], 4);

    expect(band).toStrictEqual([
      {lowest: 0.5, highest: 0.5},
      {lowest: -0.5, highest: -0.5},
    ]);
  });

  it('gives no slices for no samples', () => {
    expect(toBand([], 4)).toStrictEqual([]);
  });
});
