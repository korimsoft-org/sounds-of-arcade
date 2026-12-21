import {describe, expect, it} from '@jest/globals';
import {masterLevelSet, masterLevelSlice} from './masterLevelSlice.ts';

describe('masterLevelSlice', () => {
  it('opens at master level 1', () => {
    expect(masterLevelSlice.reducer(undefined, {type: 'init'})).toBe(1);
  });

  it.each([
    {level: 0.4, set: 0.4},
    {level: 2, set: 1},
    {level: -1, set: 0},
  ])('sets the master level $level as $set', ({level, set}) => {
    expect(masterLevelSlice.reducer(1, masterLevelSet(level))).toBe(set);
  });
});
