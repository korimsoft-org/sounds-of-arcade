import {describe, expect, it} from '@jest/globals';
import {clamp} from './clamp.ts';

describe('clamp', () => {
  it('keeps a value between -1 and 1 and cuts a louder one to -1 or 1', () => {
    expect([clamp(-3), clamp(-0.5), clamp(0.5), clamp(3)]).toStrictEqual([
      -1, -0.5, 0.5, 1,
    ]);
  });
});
