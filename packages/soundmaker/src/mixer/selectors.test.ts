import {describe, expect, it} from '@jest/globals';
import {createAppStore} from '../store/store.ts';
import {selectMasterLevel} from './selectors.ts';

describe('selectMasterLevel', () => {
  it('gives the master level', () => {
    expect(
      selectMasterLevel(createAppStore({masterLevel: 0.7}).getState()),
    ).toBe(0.7);
  });
});
