import {describe, expect, it} from '@jest/globals';
import {toPolylinePoints} from './plotScreen.ts';

describe('toPolylinePoints', () => {
  it('spreads the samples from x 0 to 100 and puts 1 at y 10, 0 at y 40 and -1 at y 70', () => {
    expect(toPolylinePoints([1, 0, -1])).toBe('0,10 50,40 100,70');
  });

  it('rounds the coordinates to two decimals', () => {
    expect(toPolylinePoints([0, 0, 0, 1 / 3])).toBe(
      '0,40 33.33,40 66.67,40 100,30',
    );
  });
});
