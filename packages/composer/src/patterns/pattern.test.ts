import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {BeatUnit, type TimeSignature} from '../song/time-signature.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import {
  type Pattern,
  PatternUnit,
  aPatternHit,
  aPatternLength,
  fitsTimeSignature,
  fittingPattern,
  withLength,
} from './pattern.ts';

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

describe('aPatternHit', () => {
  it.each([
    {dynamic: Dynamic.Accent, velocity: 120},
    {dynamic: Dynamic.Normal, velocity: 90},
    {dynamic: Dynamic.Ghost, velocity: 40},
  ])(
    'makes a hit of the dynamic $dynamic with the velocity $velocity',
    ({dynamic, velocity}: {dynamic: Dynamic; velocity: number}) => {
      expect(aPatternHit({key: 38, column: 2}, dynamic)).toStrictEqual({
        key: 38,
        column: 2,
        dynamic,
        velocity,
      });
    },
  );
});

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

describe('fitsTimeSignature for a pattern of 4 beats', () => {
  it.each([
    {numerator: 5, isFitting: true},
    {numerator: 3, isFitting: false},
  ])(
    'is $isFitting in $numerator/4, whose bar has $numerator beats',
    ({numerator, isFitting}) => {
      expect(
        fitsTimeSignature(
          aPattern({
            unit: PatternUnit.Beat,
            unitCount: 4,
            timeSignature: fourFour,
          }),
          {numerator, denominator: BeatUnit.Quarter},
        ),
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

describe('withLength', () => {
  it.each([
    {unit: PatternUnit.Beat, givenCount: 3, storedCount: 3},
    {unit: PatternUnit.Beat, givenCount: 5, storedCount: 4},
    {unit: PatternUnit.Bar, givenCount: 5, storedCount: 5},
    {unit: PatternUnit.Bar, givenCount: 129, storedCount: 128},
    {unit: PatternUnit.Bar, givenCount: 0, storedCount: 1},
    {unit: PatternUnit.Bar, givenCount: 2.6, storedCount: 3},
  ])(
    'makes a pattern in 4/4 $storedCount long for $givenCount of the unit $unit',
    ({unit, givenCount, storedCount}) => {
      expect(
        withLength(
          aPattern({
            timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
          }),
          aPatternLength(givenCount, unit),
        ),
      ).toMatchObject(aPatternLength(storedCount, unit));
    },
  );
});
