import {describe, expect, it} from '@jest/globals';
import {aPattern} from '../fixtures/a-pattern.ts';
import {PatternTint} from './pattern.ts';
import {patternTintClass} from './pattern-tint.ts';

describe('patternTintClass', () => {
  it("names the class of the pattern's tint", () => {
    expect(patternTintClass(aPattern({tint: PatternTint.Sun}))).toBe(
      'pattern-tint-sun',
    );
  });
});
