import {type Pattern, PatternTint} from './pattern.ts';

export function patternTintClass(pattern: Pick<Pattern, 'tint'>): string {
  return `pattern-tint-${pattern.tint}`;
}

export function leastUsedTint(patterns: Pattern[]): PatternTint {
  function useCount(tint: PatternTint): number {
    return patterns.filter((pattern: Pattern) => pattern.tint === tint).length;
  }
  return Object.values(PatternTint).reduce(
    (leastUsed: PatternTint, tint: PatternTint) =>
      useCount(tint) < useCount(leastUsed) ? tint : leastUsed,
  );
}
