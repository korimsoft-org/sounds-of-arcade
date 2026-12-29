import {describe, expect, it} from '@jest/globals';
import {aPattern} from '../fixtures/a-pattern.ts';
import {PatternTint} from './pattern.ts';
import {leastUsedTint, patternTintClass} from './pattern-tint.ts';

describe('patternTintClass', () => {
  it("names the class of the pattern's tint", () => {
    expect(patternTintClass(aPattern({tint: PatternTint.Sun}))).toBe(
      'pattern-tint-sun',
    );
  });
});

describe('leastUsedTint', () => {
  it('gives the colour the fewest patterns have', () => {
    expect(
      leastUsedTint(
        [
          PatternTint.Cyan,
          PatternTint.Violet,
          PatternTint.Pink,
          PatternTint.Cyan,
        ].map((tint: PatternTint) => aPattern({tint})),
      ),
    ).toBe('sun');
  });
});
