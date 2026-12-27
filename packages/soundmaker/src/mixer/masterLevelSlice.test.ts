import {describe, expect, it} from '@jest/globals';
import {masterLevelSet, masterLevelSlice} from './masterLevelSlice.ts';

describe('masterLevelSlice', () => {
  it('opens at master level 1', () => {
    expect(masterLevelSlice.reducer(undefined, {type: 'init'})).toBe(1);
  });

  it.each([
    {level: 0.4, storedLevel: 0.4},
    {level: 2, storedLevel: 1},
    {level: -1, storedLevel: 0},
  ])('sets the master level $level as $storedLevel', ({level, storedLevel}) => {
    expect(masterLevelSlice.reducer(1, masterLevelSet(level))).toBe(
      storedLevel,
    );
  });
});
