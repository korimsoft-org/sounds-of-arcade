import {describe, expect, it} from '@jest/globals';
import {createAppStore} from '../store/store.ts';
import {Dynamic} from './dynamic.ts';
import {selectPickedDynamic} from './selectors.ts';

describe('selectPickedDynamic', () => {
  it('gives the picked dynamic', () => {
    expect(
      selectPickedDynamic(createAppStore({dynamic: Dynamic.Accent}).getState()),
    ).toBe(Dynamic.Accent);
  });
});
