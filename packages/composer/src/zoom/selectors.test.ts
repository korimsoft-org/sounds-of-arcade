import {describe, expect, it} from '@jest/globals';
import {createAppStore} from '../store/store.ts';
import {selectZoom} from './selectors.ts';
import {Zoom} from './zoom.ts';

describe('selectZoom', () => {
  it('gives the picked zoom', () => {
    expect(selectZoom(createAppStore({zoom: Zoom.Double}).getState())).toBe(
      Zoom.Double,
    );
  });
});
