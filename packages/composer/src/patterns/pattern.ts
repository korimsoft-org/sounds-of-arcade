import type {SliceState} from 'korimsoft-slizz';
import {haveSameValues} from 'sounds-of-arcade-ui';
import {
  type TimeSignature,
  sixteenthsPerBar,
  sixteenthsPerBeat,
} from '../song/time-signature.ts';
import type {HitSound} from '../track/track.ts';

export const PatternUnit = {
  Beat: 'beat',
  Bar: 'bar',
} as const;

export type PatternUnit = (typeof PatternUnit)[keyof typeof PatternUnit];

export const PatternTint = {
  Cyan: 'cyan',
  Violet: 'violet',
  Sun: 'sun',
  Pink: 'pink',
} as const;

export type PatternTint = (typeof PatternTint)[keyof typeof PatternTint];

// The column counts from 0, in sixteenth notes from the start of the pattern.
export type PatternHit = HitSound & {
  column: number;
};

export type Pattern = {
  id: string;
  name: string;
  tint: PatternTint;
  unit: PatternUnit;
  unitCount: number;
  // The one it was made in, which decides how long its beats and bars are.
  timeSignature: TimeSignature;
  hits: PatternHit[];
};

export function patternById(
  patterns: SliceState<Pattern>,
  patternId: string,
): Pattern | undefined {
  return patterns.byId[patternId];
}

export function columnsPerUnit(pattern: Pattern): number {
  return pattern.unit === PatternUnit.Bar
    ? sixteenthsPerBar(pattern.timeSignature)
    : sixteenthsPerBeat(pattern.timeSignature);
}

export function fitsTimeSignature(
  pattern: Pattern,
  timeSignature: TimeSignature,
): boolean {
  return pattern.unit === PatternUnit.Bar
    ? haveSameValues(pattern.timeSignature, timeSignature)
    : columnsPerUnit(pattern) === sixteenthsPerBeat(timeSignature);
}

export function fittingPattern(
  patterns: SliceState<Pattern>,
  patternId: string,
  timeSignature: TimeSignature,
): Pattern | undefined {
  const pattern: Pattern | undefined = patternById(patterns, patternId);
  return pattern && fitsTimeSignature(pattern, timeSignature)
    ? pattern
    : undefined;
}
