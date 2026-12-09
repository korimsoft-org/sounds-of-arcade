import {clamp} from '../pcm/clamp.ts';

export function softSquare(sine: number, drive: number): number {
  return clamp(sine * drive);
}
