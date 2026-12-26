import {describe, expect, it} from '@jest/globals';
import {Dynamic} from './dynamic.ts';
import {dynamicPicked, dynamicSlice} from './dynamicSlice.ts';

describe('dynamicSlice', () => {
  it('holds the picked dynamic', () => {
    expect(
      dynamicSlice.reducer(Dynamic.Normal, dynamicPicked(Dynamic.Ghost)),
    ).toBe(Dynamic.Ghost);
  });
});
