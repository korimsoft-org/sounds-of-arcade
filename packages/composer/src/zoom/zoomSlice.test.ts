import {describe, expect, it} from '@jest/globals';
import {Zoom} from './zoom.ts';
import {zoomPicked, zoomSlice} from './zoomSlice.ts';

describe('zoomSlice', () => {
  it('holds the picked zoom', () => {
    expect(zoomSlice.reducer(Zoom.Single, zoomPicked(Zoom.Quadruple))).toBe(
      Zoom.Quadruple,
    );
  });
});
