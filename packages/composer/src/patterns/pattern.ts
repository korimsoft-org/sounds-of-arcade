import type {SliceState} from 'korimsoft-slizz';
import {haveSameValues} from 'sounds-of-arcade-ui';
import {clamp, type Interval} from 'korimsoft-korimath';
import {barCountLimits} from '../song/settings.ts';
import {
  type TimeSignature,
  sixteenthsPerBar,
  sixteenthsPerBeat,
} from '../song/time-signature.ts';
import {type Dynamic, dynamicVelocities} from '../dynamics/dynamic.ts';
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

export type PatternLength = {
  unit: PatternUnit;
  unitCount: number;
};

export function aPatternLength(
  unitCount: number,
  unit: PatternUnit,
): PatternLength {
  return {unit, unitCount};
}

export function lengthText({unit, unitCount}: PatternLength): string {
  const unitName: string = unit === PatternUnit.Bar ? 'bar' : 'beat';
  return `${unitCount} ${unitName}${unitCount === 1 ? '' : 's'}`;
}

// The column counts from 0, in sixteenth notes from the start of the pattern.
export type PatternPlace = {
  key: number;
  column: number;
};

export type PatternHit = HitSound & PatternPlace;

export function aPatternHit(
  {key, column}: PatternPlace,
  dynamic: Dynamic,
): PatternHit {
  return {key, column, dynamic, velocity: dynamicVelocities[dynamic]};
}

export type Pattern = PatternLength & {
  id: string;
  name: string;
  tint: PatternTint;
  // The one it was made in, which decides how long its beats and bars are.
  timeSignature: TimeSignature;
  hits: PatternHit[];
};

// What the track shows of a pattern, which stays the same while its hits are edited.
export type PatternLook = Pick<Pattern, 'id' | 'name' | 'tint'>;

export function patternById(
  patterns: SliceState<Pattern>,
  patternId: string,
): Pattern | undefined {
  return patterns.byId[patternId];
}

const hitIndexes = new WeakMap<PatternHit[], Map<string, PatternHit>>();

function placeName({key, column}: PatternPlace): string {
  return `${key}-${column}`;
}

// Every cell in view asks for its hit at every change, too often to search a long pattern each time. An edit has to make a new array of hits, or the index goes stale.
function indexOfHits(hits: PatternHit[]): Map<string, PatternHit> {
  const knownIndex: Map<string, PatternHit> | undefined = hitIndexes.get(hits);
  if (knownIndex !== undefined) {
    return knownIndex;
  }

  const newIndex = new Map<string, PatternHit>(
    hits.map((hit: PatternHit) => [placeName(hit), hit]),
  );
  hitIndexes.set(hits, newIndex);
  return newIndex;
}

export function hitInPattern(
  pattern: Pattern,
  place: PatternPlace,
): PatternHit | undefined {
  return indexOfHits(pattern.hits).get(placeName(place));
}

export type PatternMeasure = Pick<
  Pattern,
  'unit' | 'unitCount' | 'timeSignature'
>;

export function columnsPerUnit(
  pattern: Pick<PatternMeasure, 'unit' | 'timeSignature'>,
): number {
  return pattern.unit === PatternUnit.Bar
    ? sixteenthsPerBar(pattern.timeSignature)
    : sixteenthsPerBeat(pattern.timeSignature);
}

function beatsPerBar(timeSignature: TimeSignature): number {
  return sixteenthsPerBar(timeSignature) / sixteenthsPerBeat(timeSignature);
}

// A block of beats never crosses the end of a bar, so more beats than a bar has could not be placed.
export function unitCountLimits(
  unit: PatternUnit,
  timeSignature: TimeSignature,
): Interval {
  return unit === PatternUnit.Bar
    ? barCountLimits
    : {lower: 1, upper: beatsPerBar(timeSignature)};
}

export function withLength(
  pattern: Pattern,
  {unit, unitCount}: PatternLength,
): Pattern {
  const limitedCount: number = clamp(
    Math.round(unitCount),
    unitCountLimits(unit, pattern.timeSignature),
  );
  return pattern.unit === unit && pattern.unitCount === limitedCount
    ? pattern
    : {...pattern, unit, unitCount: limitedCount};
}

export function fitsTimeSignature(
  pattern: Pattern,
  timeSignature: TimeSignature,
): boolean {
  return pattern.unit === PatternUnit.Bar
    ? haveSameValues(pattern.timeSignature, timeSignature)
    : columnsPerUnit(pattern) === sixteenthsPerBeat(timeSignature) &&
        pattern.unitCount <= beatsPerBar(timeSignature);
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
