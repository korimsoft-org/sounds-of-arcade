import type {Pattern} from './pattern.ts';

export function patternTintClass(pattern: Pick<Pattern, 'tint'>): string {
  return `pattern-tint-${pattern.tint}`;
}
