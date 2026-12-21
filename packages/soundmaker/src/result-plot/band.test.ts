import {describe, expect, it} from '@jest/globals';
import {type Slice, toBand} from './band.ts';

describe('toBand', () => {
  it('gives the lowest and the highest sample of each slice: 6 samples in 3 slices of 2', () => {
    const band: Slice[] = toBand([0, 0.5, -0.2, 1, -1, 0.3], 3);

    expect(band).toStrictEqual([
      {lowest: 0, highest: 0.5, isClipped: false},
      {lowest: -0.2, highest: 1, isClipped: false},
      {lowest: -1, highest: 0.3, isClipped: false},
    ]);
  });

  it('spreads samples that do not divide evenly: 5 samples in 2 slices of 2 and 3', () => {
    const band: Slice[] = toBand([0.1, 0.2, -0.3, 0.4, -0.5], 2);

    expect(band).toStrictEqual([
      {lowest: 0.1, highest: 0.2, isClipped: false},
      {lowest: -0.5, highest: 0.4, isClipped: false},
    ]);
  });

  it('makes one slice per sample when there are fewer samples than slices: 2 samples for 4 slices', () => {
    const band: Slice[] = toBand([0.5, -0.5], 4);

    expect(band).toStrictEqual([
      {lowest: 0.5, highest: 0.5, isClipped: false},
      {lowest: -0.5, highest: -0.5, isClipped: false},
    ]);
  });

  it('cuts the samples beyond -1 to 1 to full scale and marks their slices as clipped: 1.4 and -1.2 in the first slice', () => {
    const band: Slice[] = toBand([1.4, -1.2, 0.5, -0.5], 2);

    expect(band).toStrictEqual([
      {lowest: -1, highest: 1, isClipped: true},
      {lowest: -0.5, highest: 0.5, isClipped: false},
    ]);
  });

  it('does not mark a slice that reaches full scale without going beyond it: 1 and -1', () => {
    expect(toBand([1, -1], 1)).toStrictEqual([
      {lowest: -1, highest: 1, isClipped: false},
    ]);
  });

  it('gives no slices for no samples', () => {
    expect(toBand([], 4)).toStrictEqual([]);
  });
});
