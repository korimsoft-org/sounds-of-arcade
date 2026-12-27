import {describe, expect, it} from '@jest/globals';
import {BeatUnit, type TimeSignature} from '../song/time-signature.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import {
  type Pattern,
  PatternUnit,
  fitsTimeSignature,
  fittingPattern,
} from './pattern.ts';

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

describe('fittingPattern', () => {
  const verse: Pattern = aPattern({
    id: 'verse',
    unit: PatternUnit.Bar,
    timeSignature: fourFour,
  });

  it.each([
    {patternId: 'verse', numerator: 4, foundPattern: verse},
    {patternId: 'verse', numerator: 3, foundPattern: undefined},
    {patternId: 'unknown', numerator: 4, foundPattern: undefined},
  ])(
    'looks up the 4/4 pattern "verse" by the id $patternId in $numerator/4',
    ({patternId, numerator, foundPattern}) => {
      expect(
        fittingPattern(sliceStateOf([verse]), patternId, {
          numerator,
          denominator: BeatUnit.Quarter,
        }),
      ).toBe(foundPattern);
    },
  );
});
