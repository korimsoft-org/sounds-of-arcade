import type {SliceState} from 'korimsoft-slizz';
import {clamp, type Interval} from 'korimsoft-korimath';
import {barCountLimits} from '../song/settings.ts';
import {
  type TimeSignature,
  beatsPerBar,
  sixteenthsPerBeat,
} from '../song/time-signature.ts';
import {type Dynamic, dynamicVelocities} from '../dynamics/dynamic.ts';
import {pluralize} from '../text/pluralize.ts';
import type {HitSound} from '../track/track.ts';

export const PatternTint = {
  Cyan: 'cyan',
  Violet: 'violet',
  Sun: 'sun',
  Pink: 'pink',
} as const;

export type PatternTint = (typeof PatternTint)[keyof typeof PatternTint];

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

export type Pattern = {
  id: string;
  name: string;
  tint: PatternTint;
  beatCount: number;
  // The one it was made in, which decides how long its beats are.
  timeSignature: TimeSignature;
  hits: PatternHit[];
};

export function lengthText({beatCount}: Pattern): string {
  return pluralize(beatCount, 'beat');
}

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

export function columnCountOf(pattern: Pattern): number {
  return pattern.beatCount * sixteenthsPerBeat(pattern.timeSignature);
}

export function beatCountLimits(timeSignature: TimeSignature): Interval {
  return {lower: 1, upper: barCountLimits.upper * beatsPerBar(timeSignature)};
}

export function withBeatCount(pattern: Pattern, beatCount: number): Pattern {
  const limitedCount: number = clamp(
    Math.round(beatCount),
    beatCountLimits(pattern.timeSignature),
  );
  return pattern.beatCount === limitedCount
    ? pattern
    : {...pattern, beatCount: limitedCount};
}

export function fitsTimeSignature(
  pattern: Pattern,
  timeSignature: TimeSignature,
): boolean {
  return (
    sixteenthsPerBeat(pattern.timeSignature) ===
    sixteenthsPerBeat(timeSignature)
  );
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
