import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {BeatUnit, type TimeSignature} from '../song/time-signature.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import {
  type Pattern,
  aPatternHit,
  fitsTimeSignature,
  fittingPattern,
  withBeatCount,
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
  numerator: number;
  denominator: BeatUnit;
  isFitting: boolean;
};

describe('fitsTimeSignature', () => {
  it.each<FitCase>([
    {numerator: 4, denominator: 4, isFitting: true},
    {numerator: 3, denominator: 4, isFitting: true},
    {numerator: 8, denominator: 8, isFitting: false},
    {numerator: 6, denominator: 8, isFitting: false},
  ])(
    'is $isFitting for a pattern of 4 beats made in 4/4 in $numerator/$denominator',
    ({numerator, denominator, isFitting}: FitCase) => {
      expect(
        fitsTimeSignature(aPattern({beatCount: 4, timeSignature: fourFour}), {
          numerator,
          denominator,
        }),
      ).toBe(isFitting);
    },
  );
});

type LookupCase = {
  patternId: string;
  denominator: BeatUnit;
  foundPattern: Pattern | undefined;
};

describe('fittingPattern', () => {
  const verse: Pattern = aPattern({
    id: 'verse',
    beatCount: 4,
    timeSignature: fourFour,
  });

  it.each<LookupCase>([
    {patternId: 'verse', denominator: 4, foundPattern: verse},
    {patternId: 'verse', denominator: 8, foundPattern: undefined},
    {patternId: 'unknown', denominator: 4, foundPattern: undefined},
  ])(
    'looks up the 4/4 pattern "verse" by the id $patternId in 4/$denominator',
    ({patternId, denominator, foundPattern}: LookupCase) => {
      expect(
        fittingPattern(sliceStateOf([verse]), patternId, {
          numerator: 4,
          denominator,
        }),
      ).toBe(foundPattern);
    },
  );
});

describe('withBeatCount', () => {
  it.each([
    {givenCount: 5, storedCount: 5},
    {givenCount: 513, storedCount: 512},
    {givenCount: 0, storedCount: 1},
    {givenCount: 2.6, storedCount: 3},
  ])(
    'makes a pattern in 4/4 $storedCount beats long for $givenCount',
    ({givenCount, storedCount}) => {
      expect(
        withBeatCount(aPattern({timeSignature: fourFour}), givenCount)
          .beatCount,
      ).toBe(storedCount);
    },
  );
});
