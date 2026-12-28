import type {TimeSignature} from '../song/time-signature.ts';
import {
  type Pattern,
  type PatternHit,
  type PatternLength,
  PatternTint,
} from './pattern.ts';

type NewPatternContent = {
  id: string;
  length: PatternLength;
  timeSignature: TimeSignature;
  hits: PatternHit[];
};

function freeName(patterns: Pattern[]): string {
  const takenNames: string[] = patterns.map(({name}: Pattern) => name);
  let number: number = patterns.length + 1;
  while (takenNames.includes(`Pattern ${number}`)) {
    number += 1;
  }
  return `Pattern ${number}`;
}

function leastUsedTint(patterns: Pattern[]): PatternTint {
  function useCount(tint: PatternTint): number {
    return patterns.filter((pattern: Pattern) => pattern.tint === tint).length;
  }
  return Object.values(PatternTint).reduce(
    (leastUsed: PatternTint, tint: PatternTint) =>
      useCount(tint) < useCount(leastUsed) ? tint : leastUsed,
  );
}

export function newPattern(
  existingPatterns: Pattern[],
  {id, length, timeSignature, hits}: NewPatternContent,
): Pattern {
  return {
    id,
    name: freeName(existingPatterns),
    tint: leastUsedTint(existingPatterns),
    unit: length.unit,
    unitCount: length.unitCount,
    timeSignature: {...timeSignature},
    hits,
  };
}
