import {BeatUnit} from '../song/time-signature.ts';
import {type Pattern, PatternTint, PatternUnit} from '../patterns/pattern.ts';

export function aPattern(changes: Partial<Pattern>): Pattern {
  return {
    id: 'pattern',
    name: 'Pattern',
    tint: PatternTint.Cyan,
    unit: PatternUnit.Bar,
    unitCount: 1,
    timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
    hits: [],
    ...changes,
  };
}
