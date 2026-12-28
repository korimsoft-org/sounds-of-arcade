import {describe, expect, it} from '@jest/globals';
import {aPattern} from '../fixtures/a-pattern.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {newPattern} from './new-pattern.ts';
import {type Pattern, PatternTint, PatternUnit} from './pattern.ts';

function newBeatAfter(existingPatterns: Pattern[]): Pattern {
  return newPattern(existingPatterns, {
    id: 'new',
    length: {unit: PatternUnit.Beat, unitCount: 2},
    timeSignature: {numerator: 7, denominator: BeatUnit.Eighth},
    hits: [],
  });
}

describe('newPattern', () => {
  it('has the given length and time signature', () => {
    expect(newBeatAfter([])).toMatchObject({
      id: 'new',
      unit: 'beat',
      unitCount: 2,
      timeSignature: {numerator: 7, denominator: 8},
    });
  });

  it.each([
    {existingNames: [], name: 'Pattern 1'},
    {existingNames: ['Verse', 'Fill'], name: 'Pattern 3'},
    {existingNames: ['Pattern 2'], name: 'Pattern 3'},
  ])('is called $name beside $existingNames', ({existingNames, name}) => {
    expect(
      newBeatAfter(
        existingNames.map((existingName: string) =>
          aPattern({name: existingName}),
        ),
      ).name,
    ).toBe(name);
  });

  it('takes the colour the fewest patterns have', () => {
    expect(
      newBeatAfter(
        [
          PatternTint.Cyan,
          PatternTint.Violet,
          PatternTint.Pink,
          PatternTint.Cyan,
        ].map((tint: PatternTint) => aPattern({tint})),
      ).tint,
    ).toBe('sun');
  });
});
