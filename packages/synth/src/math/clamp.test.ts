import {describe, expect, it} from '@jest/globals';
import {clamp} from './clamp.ts';

describe('clamp', () => {
  it('keeps a value between -1 and 1 and cuts a louder one to -1 or 1', () => {
    expect([
      clamp(-3, -1, 1),
      clamp(-0.5, -1, 1),
      clamp(0.5, -1, 1),
      clamp(3, -1, 1),
    ]).toStrictEqual([-1, -0.5, 0.5, 1]);
  });

  it('limits a value to any range: 440 Hz between 20 Hz and 300 Hz is 300 Hz', () => {
    expect(clamp(440, 20, 300)).toBe(300);
  });

  it('raises a value below the range to its lower end', () => {
    expect(clamp(5, 20, 300)).toBe(20);
  });
});
