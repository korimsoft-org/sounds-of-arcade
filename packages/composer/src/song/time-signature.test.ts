import {describe, expect, it} from '@jest/globals';
import {
  type TimeSignature,
  beatsPerBar,
  sixteenthsPerBar,
  sixteenthsPerBeat,
  sixteenthsPerTempoBeat,
} from './time-signature.ts';

type SignatureCase = TimeSignature & {sixteenths: number};

describe('sixteenthsPerBar', () => {
  it.each<SignatureCase>([
    {numerator: 4, denominator: 4, sixteenths: 16},
    {numerator: 3, denominator: 4, sixteenths: 12},
    {numerator: 6, denominator: 8, sixteenths: 12},
    {numerator: 3, denominator: 2, sixteenths: 24},
    {numerator: 7, denominator: 16, sixteenths: 7},
  ])(
    'is $sixteenths in $numerator/$denominator',
    ({numerator, denominator, sixteenths}: SignatureCase) => {
      expect(sixteenthsPerBar({numerator, denominator})).toBe(sixteenths);
    },
  );
});

describe('beatsPerBar', () => {
  it.each<TimeSignature & {beats: number}>([
    {numerator: 3, denominator: 4, beats: 3},
    {numerator: 7, denominator: 8, beats: 7},
    {numerator: 6, denominator: 8, beats: 2},
  ])(
    'is $beats in $numerator/$denominator',
    ({numerator, denominator, beats}) => {
      expect(beatsPerBar({numerator, denominator})).toBe(beats);
    },
  );
});

describe('sixteenthsPerBeat', () => {
  it.each<SignatureCase>([
    {numerator: 4, denominator: 4, sixteenths: 4},
    {numerator: 6, denominator: 4, sixteenths: 4},
    {numerator: 2, denominator: 2, sixteenths: 8},
    {numerator: 7, denominator: 8, sixteenths: 2},
    {numerator: 3, denominator: 8, sixteenths: 2},
    {numerator: 6, denominator: 8, sixteenths: 6},
    {numerator: 15, denominator: 8, sixteenths: 6},
    {numerator: 6, denominator: 16, sixteenths: 3},
  ])(
    'is $sixteenths in $numerator/$denominator',
    ({numerator, denominator, sixteenths}: SignatureCase) => {
      expect(sixteenthsPerBeat({numerator, denominator})).toBe(sixteenths);
    },
  );
});

describe('sixteenthsPerTempoBeat', () => {
  it.each<SignatureCase>([
    {numerator: 4, denominator: 4, sixteenths: 4},
    {numerator: 7, denominator: 8, sixteenths: 4},
    {numerator: 2, denominator: 2, sixteenths: 4},
    {numerator: 6, denominator: 8, sixteenths: 6},
    {numerator: 6, denominator: 16, sixteenths: 3},
  ])(
    'is $sixteenths in $numerator/$denominator',
    ({numerator, denominator, sixteenths}: SignatureCase) => {
      expect(sixteenthsPerTempoBeat({numerator, denominator})).toBe(sixteenths);
    },
  );
});
