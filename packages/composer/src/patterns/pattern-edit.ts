import {clamp} from 'korimsoft-korimath';
import {
  type Dynamic,
  dynamicVelocities,
  velocityLimits,
} from '../dynamics/dynamic.ts';
import {
  type Pattern,
  type PatternHit,
  type PatternPlace,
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
        : [
            ...otherHits,
            {...place, dynamic, velocity: dynamicVelocities[dynamic]},
          ],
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
  return {
    ...pattern,
    hits: pattern.hits.map((hit: PatternHit) =>
      hit === currentHit ? {...hit, velocity: limitedVelocity} : hit,
    ),
  };
}
