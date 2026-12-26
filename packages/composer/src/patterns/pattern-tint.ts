import type {Pattern} from './pattern.ts';

export function patternTintClass(pattern: Pattern): string {
  return `pattern-tint-${pattern.tint}`;
}
