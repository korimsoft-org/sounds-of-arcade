import {clamp} from 'korimsoft-korimath';
import {aBuilder} from 'korimsoft-tyfun';
import {type Dynamic, velocityLimits} from '../dynamics/dynamic.ts';
import {
  type Pattern,
  type PatternHit,
  type PatternPlace,
  aPatternHit,
  hitInPattern,
} from './pattern.ts';

export function withPatternHitToggled(
  pattern: Pattern,
  place: PatternPlace,
  dynamic: Dynamic,
): Pattern {
  const currentHit: PatternHit | undefined = hitInPattern(pattern, place);
  const otherHits: PatternHit[] = pattern.hits.filter(
    (hit: PatternHit) => hit !== currentHit,
  );
  return {
    ...pattern,
    hits:
      currentHit?.dynamic === dynamic
        ? otherHits
        : [...otherHits, aPatternHit(place, dynamic)],
  };
}

export function withPatternVelocity(
  pattern: Pattern,
  place: PatternPlace,
  velocity: number,
): Pattern {
  const currentHit: PatternHit | undefined = hitInPattern(pattern, place);
  const limitedVelocity: number = clamp(velocity, velocityLimits);

  if (currentHit === undefined || currentHit.velocity === limitedVelocity) {
    return pattern;
  }
  const updatedHits: PatternHit[] = pattern.hits.map((hit: PatternHit) =>
    hit === currentHit
      ? aBuilder<PatternHit>(hit).withVelocity(limitedVelocity).build()
      : hit,
  );
  // aBuilder would copy every hit here, and a cell redraws when its hit is a new object.
  return {...pattern, hits: updatedHits};
}
