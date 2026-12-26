import {describe, expect, it} from '@jest/globals';
import {BeatUnit, type TimeSignature} from '../song/time-signature.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {PatternUnit, fitsTimeSignature} from './pattern.ts';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

type FitCase = {
  unit: PatternUnit;
  numerator: number;
  denominator: BeatUnit;
  isFitting: boolean;
};

describe('fitsTimeSignature', () => {
  it.each<FitCase>([
    {unit: PatternUnit.Bar, numerator: 4, denominator: 4, isFitting: true},
    {unit: PatternUnit.Bar, numerator: 3, denominator: 4, isFitting: false},
    {unit: PatternUnit.Bar, numerator: 8, denominator: 8, isFitting: false},
    {unit: PatternUnit.Beat, numerator: 3, denominator: 4, isFitting: true},
    {unit: PatternUnit.Beat, numerator: 6, denominator: 8, isFitting: false},
  ])(
    'is $isFitting for a pattern counted in the unit $unit of 4/4 in $numerator/$denominator',
    ({unit, numerator, denominator, isFitting}: FitCase) => {
      expect(
        fitsTimeSignature(aPattern({unit, timeSignature: fourFour}), {
          numerator,
          denominator,
        }),
      ).toBe(isFitting);
    },
  );
});
